import express from 'express';
import multer from 'multer';
import { PDFDocument, rgb } from 'pdf-lib';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/upload', upload.single('pdf'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }

    try {
        const pdfDoc = await PDFDocument.load(req.file.buffer);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];

        // Assuming the price is on the first page and located at these coordinates
        // These would need to be adjusted for your specific PDF layout
        firstPage.drawRectangle({
            x: 100,
            y: 100,
            width: 200,
            height: 50,
            color: rgb(0, 0, 0),
        });

        const pdfBytes = await pdfDoc.save();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=redacted.pdf');
        res.send(Buffer.from(pdfBytes));
    } catch (error) {
        console.error(error);
        res.status(500).send('Error processing PDF.');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
