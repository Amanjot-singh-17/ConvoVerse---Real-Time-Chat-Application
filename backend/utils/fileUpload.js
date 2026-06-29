import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Configure Cloudinary with environment variables
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads a file to Cloudinary
 * @param {Object} file - The file to upload (from multer)
 * @returns {Promise<Object>} - The upload result containing URL and public_id
 */
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        // Determine resource type based on mimetype
        const isAudio = file.mimetype.startsWith('audio/');
        const isVideo = file.mimetype.startsWith('video/');
        
        // Set folder and resource type based on file type
        let folder = 'conversation-app/other';
        let resourceType = 'auto';
        
        if (isAudio) {
            folder = 'conversation-app/audio';
            resourceType = 'video'; // Cloudinary treats audio as video
        } else if (isVideo) {
            folder = 'conversation-app/videos';
            resourceType = 'video';
        } else if (file.mimetype.startsWith('image/')) {
            folder = 'conversation-app/images';
        }
        
        const options = {
            folder,
            resource_type: resourceType,
            public_id: `${Date.now()}-${file.originalname.split('.')[0]}`,
            overwrite: true
        };

        // Set specific options based on file type
        if (isAudio) {
            options.audio_codec = 'aac';
            options.bit_rate = '128k';
        } else if (isVideo) {
            options.resource_type = 'video';
            options.chunk_size = 6000000; // 6MB chunks for better handling of large files
            options.eager = [
                { width: 300, height: 300, crop: 'pad', audio_codec: 'none' }, 
                { width: 160, height: 100, crop: 'crop', gravity: 'south', audio_codec: 'none' }
            ];
            options.eager_async = true;
            options.eager_notification_url = 'https://your-website.com/notify_endpoint';
        }

        // Convert the buffer to a data URI
        const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

        // Upload the file to Cloudinary
        cloudinary.uploader.upload(dataUri, options, (error, result) => {
            if (error) {
                console.error('Error uploading to Cloudinary:', error);
                return reject(error);
            }
            
            if (!result || !result.secure_url) {
                const error = new Error('Invalid response from Cloudinary');
                console.error('Invalid Cloudinary response:', result);
                return reject(error);
            }

            resolve({
                url: result.secure_url,
                publicId: result.public_id,
                resourceType: isAudio ? 'audio' : isVideo ? 'video' : 'image'
            });
        });
    });
};

/**
 * Deletes a file from Cloudinary
 * @param {string} publicId - The public ID of the file to delete
 * @returns {Promise<Object>} - The deletion result
 */
const deleteFromCloudinary = (publicId) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.destroy(publicId, (error, result) => {
            if (error) {
                console.error('Error deleting from Cloudinary:', error);
                return reject(error);
            }
            resolve(result);
        });
    });
};

export { uploadToCloudinary, deleteFromCloudinary };
