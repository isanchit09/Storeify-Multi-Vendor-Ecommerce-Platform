import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created } from '../utils/respond.js';

const ALLOWED_FOLDERS = new Set(['products', 'stores', 'avatars']);

export const uploadController = {
  image: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw ApiError.badRequest('Choose an image to upload.');
    }

    const folder = ALLOWED_FOLDERS.has(req.query.folder) ? req.query.folder : 'products';
    const targetDir = path.join(env.uploadDir, folder);
    await fs.mkdir(targetDir, { recursive: true });

    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;
    const targetPath = path.join(targetDir, filename);

    const info = await sharp(req.file.buffer)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(targetPath);

    return created(res, {
      url: `/uploads/${folder}/${filename}`,
      width: info.width,
      height: info.height,
      size: info.size,
      format: 'webp',
    });
  }),
};
