const express = require('express');
const multer  = require('multer');
const router  = express.Router();
const upload  = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/extract', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const ext = req.file.originalname.split('.').pop().toLowerCase();
    let text = '';

    if (ext === 'txt') {
      text = req.file.buffer.toString('utf-8');

    } else if (ext === 'pdf') {
      const pdfParse = require('pdf-parse');
      const data     = await pdfParse(req.file.buffer);
      text = data.text;

    } else if (ext === 'docx') {
      const mammoth = require('mammoth');
      const result  = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = result.value;

    } else {
      return res.status(400).json({ error: `Unsupported file type: .${ext}` });
    }

    res.json({ text, fileName: req.file.originalname });
  } catch (err) {
    console.error('Extraction error:', err.message);
    next(err);
  }
});

module.exports = router;