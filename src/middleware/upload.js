import multer from 'multer';
import path from 'path';
import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

// Allowed file types
const allowedFileTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx|txt/;

// File filter
const fileFilter = (req, file, cb) => {
  const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedFileTypes.test(file.mimetype);

  if (extname || mimetype) {
    return cb(null, true);
  }
  cb(new Error('Invalid file type. Only documents and images are allowed.'));
};

// Use memory storage (no disk storage)
const storage = multer.memoryStorage();

// Upload configuration
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter
});

/**
 * Generate clean public_id for Cloudinary
 * Removes spaces and special characters, no file extension
 */
const generatePublicId = (originalName) => {
  const ext = path.extname(originalName);
  const nameWithoutExt = originalName.replace(ext, '');
  // Remove spaces and special characters, convert to lowercase
  const cleanName = nameWithoutExt
    .replace(/[^a-zA-Z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  // Add timestamp for uniqueness
  const timestamp = Date.now();
  return `cubez-documents/${cleanName}-${timestamp}`;
};

/**
 * Get file extension from original filename
 */
const getFileExtension = (originalName) => {
  return path.extname(originalName).toLowerCase().replace('.', '');
};

/**
 * Upload file buffer to Cloudinary using upload_stream
 */
// const uploadToCloudinary = (file) => {
//   return new Promise((resolve, reject) => {
//     const publicId = generatePublicId(file.originalname);
//     const format = getFileExtension(file.originalname);

//     // Create readable stream from buffer
//     const stream = Readable.from(file.buffer);

//     // Create upload stream
//     const uploadStream = cloudinary.uploader.upload_stream(
//       {
//         resource_type: 'auto',
//         type: 'upload',
//         access_mode: 'public',
//         folder: 'cubez-documents',
//         public_id: publicId.split('/').pop(), // Just the name, folder is set separately
//         format: format,
//         use_filename: false,
//         unique_filename: false
//       },
//       (error, result) => {
//         if (error) {
//           console.error('Cloudinary upload error:', error);
//           reject(error);
//         } else {
//           console.log('Cloudinary upload result:');
//           console.log('  secure_url:', result.secure_url);
//           console.log('  public_id:', result.public_id);
//           console.log('  resource_type:', result.resource_type);
//           console.log('  type:', result.type);
//           resolve(result);
//         }
//       }
//     );

//     // Pipe the buffer stream to upload stream
//     stream.pipe(uploadStream);
//   });
// };
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const publicId = generatePublicId(file.originalname);

    const stream = Readable.from(file.buffer);

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto', // ✅ BEST
        type: 'upload',
        access_mode: 'public',
        folder: 'cubez-documents',

        public_id: publicId, // ✅ FIXED

        use_filename: false,
        unique_filename: false
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          console.log('Cloudinary upload result:');
          console.log('secure_url:', result.secure_url);
          console.log('public_id:', result.public_id);
          console.log('resource_type:', result.resource_type);
          resolve(result);
        }
      }
    );

    stream.pipe(uploadStream);
  });
};
/**
 * Delete file from Cloudinary by public_id
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'auto'
    });
    console.log('Cloudinary delete result:', result);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Single file upload middleware with Cloudinary
const uploadSingle = (fieldName) => {
  return [
    upload.single(fieldName),
    async (req, res, next) => {
      if (!req.file) {
        return next();
      }
      try {
        const result = await uploadToCloudinary(req.file);
        // Attach Cloudinary result to req.file
        req.file.cloudinaryResult = {
          secure_url: result.secure_url,
          public_id: result.public_id,
          resource_type: result.resource_type,
          bytes: result.bytes,
          format: result.format
        };
        next();
      } catch (error) {
        next(error);
      }
    }
  ];
};

// Multiple files upload middleware with Cloudinary
const uploadMultiple = (fieldName, maxCount = 5) => {
  return [
    upload.array(fieldName, maxCount),
    async (req, res, next) => {
      if (!req.files || req.files.length === 0) {
        return next();
      }
      try {
        const uploadPromises = req.files.map(file => uploadToCloudinary(file));
        const results = await Promise.all(uploadPromises);
        // Attach Cloudinary results to req.files
        req.files = req.files.map((file, index) => ({
          ...file,
          cloudinaryResult: {
            secure_url: results[index].secure_url,
            public_id: results[index].public_id,
            resource_type: results[index].resource_type,
            bytes: results[index].bytes,
            format: results[index].format
          }
        }));
        next();
      } catch (error) {
        next(error);
      }
    }
  ];
};

// Multiple fields upload middleware with Cloudinary
const uploadFields = (fields) => {
  return [
    upload.fields(fields),
    async (req, res, next) => {
      if (!req.files) {
        return next();
      }
      try {
        const fieldNames = Object.keys(req.files);
        for (const fieldName of fieldNames) {
          const files = req.files[fieldName];
          for (const file of files) {
            const result = await uploadToCloudinary(file);
            file.cloudinaryResult = {
              secure_url: result.secure_url,
              public_id: result.public_id,
              resource_type: result.resource_type,
              bytes: result.bytes,
              format: result.format
            };
          }
        }
        next();
      } catch (error) {
        next(error);
      }
    }
  ];
};

export { uploadSingle, uploadMultiple, uploadFields, deleteFromCloudinary };