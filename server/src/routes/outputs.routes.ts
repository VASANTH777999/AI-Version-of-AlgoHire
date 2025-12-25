import { Router, Request, Response } from 'express';
import path from 'path';
import { promises as fs } from 'fs';

const router = Router();

// Serve processed video files
router.get('/:filename', async (req: Request, res: Response) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, '../../outputs', filename);

        // Check if file exists
        try {
            await fs.access(filePath);
        } catch {
            return res.status(404).json({ error: 'File not found' });
        }

        // Send file
        res.download(filePath, filename);
    } catch (error: any) {
        console.error('[Outputs] Error:', error);
        res.status(500).json({ error: 'Failed to download file' });
    }
});

export default router;
