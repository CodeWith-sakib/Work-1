const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

function configureCloudinary() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error('Missing Cloudinary environment variables. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.');
    }

    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true
    });
}

function getResourceType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (['.mp4', '.webm', '.mov', '.avi', '.mkv'].includes(ext)) {
        return 'video';
    }
    if (['.mp3', '.wav', '.aac', '.ogg'].includes(ext)) {
        return 'video';
    }
    return 'image';
}

function getPublicId(filePath, folder = 'aman-portfolio') {
    const baseName = path.parse(filePath).name;
    return `${folder}/${baseName}`;
}

async function uploadAsset(filePath, options = {}) {
    configureCloudinary();

    const absPath = path.resolve(filePath);
    if (!fs.existsSync(absPath)) {
        throw new Error(`File not found: ${absPath}`);
    }

    const resourceType = options.resourceType || getResourceType(absPath);
    const publicId = options.publicId || getPublicId(absPath, options.folder);

    const result = await cloudinary.uploader.upload(absPath, {
        public_id: publicId,
        resource_type: resourceType,
        overwrite: options.overwrite ?? true,
        invalidate: true,
        timeout: options.timeout || 120000,
        chunk_size: options.chunkSize || 5242880
    });

    return {
        file: path.basename(absPath),
        publicId,
        resourceType,
        secureUrl: result.secure_url,
        optimizedUrl: getOptimizedUrl(publicId, { resourceType })
    };
}

async function uploadAssetsBulk(assetsDir = './Assets', options = {}) {
    configureCloudinary();

    const absDir = path.resolve(assetsDir);
    if (!fs.existsSync(absDir)) {
        throw new Error(`Directory not found: ${absDir}`);
    }

    const files = fs.readdirSync(absDir)
        .filter((file) => !file.startsWith('.'))
        .map((file) => path.join(absDir, file));

    const results = [];
    for (const filePath of files) {
        const uploaded = await uploadAsset(filePath, options);
        results.push(uploaded);
    }

    return results;
}

function getOptimizedUrl(publicId, options = {}) {
    configureCloudinary();
    const resourceType = options.resourceType || 'image';

    const transformation = [
        { fetch_format: 'auto', quality: 'auto' }
    ];

    if (options.width) {
        transformation.push({ width: options.width, crop: 'scale' });
    }

    return cloudinary.url(publicId, {
        secure: true,
        resource_type: resourceType,
        transformation
    });
}

async function runCli() {
    const command = process.argv[2];
    const target = process.argv[3];

    try {
        if (command === 'upload' && target) {
            const stats = fs.statSync(path.resolve(target));
            if (stats.isDirectory()) {
                const results = await uploadAssetsBulk(target);
                console.log(JSON.stringify(results, null, 2));
                return;
            }

            const result = await uploadAsset(target);
            console.log(JSON.stringify(result, null, 2));
            return;
        }

        if (command === 'url' && target) {
            const resourceType = process.argv[4] || 'image';
            console.log(getOptimizedUrl(target, { resourceType }));
            return;
        }

        console.log('Usage:');
        console.log('  node cloudinary.js upload ./Assets');
        console.log('  node cloudinary.js upload ./Assets/v1.mp4');
        console.log('  node cloudinary.js url aman-portfolio/v1 video');
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    runCli();
}

module.exports = {
    uploadAsset,
    uploadAssetsBulk,
    getOptimizedUrl
};