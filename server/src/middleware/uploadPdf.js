import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const MAX_MB = 5;

// memoryStorage keeps the file in RAM only. It is never written to disk or to the database.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 1, fields: 0 },
}).single('resume');

/** Accepts one real PDF of up to 5 MB in the form field "resume". */
export function uploadPdf(req, res, next) {
  upload(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError(413, 'FILE_TOO_LARGE', `This file is over ${MAX_MB} MB. Export a smaller PDF.`));
    }
    if (err instanceof multer.MulterError) return next(new AppError(400, 'BAD_UPLOAD', 'Upload one PDF file.'));
    if (err) return next(err);
    if (!req.file) return next(new AppError(400, 'FILE_MISSING', 'Choose a PDF to upload.'));
    // A renamed .exe can claim to be a PDF, so check the first bytes and not only the name.
    if (req.file.buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return next(new AppError(415, 'NOT_A_PDF', 'Only PDF files work here. Save your resume as PDF first.'));
    }
    return next();
  });
}
