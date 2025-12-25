import path from 'path';
import { promises as fs } from 'fs';
import Ffmpeg from 'fluent-ffmpeg';

// Processing algorithm types
export type ProcessingAlgorithm = 'ffmpeg' | 'handbrake' | 'moviepy';

// Resolution mappings
const RESOLUTIONS = {
    'P1': { width: 854, height: 480, name: '480p' },
    'P2': { width: 1280, height: 720, name: '720p' },
    'P3': { width: 1920, height: 1080, name: '1080p' }
};

// Codec settings for each variant
const CODEC_SETTINGS = {
    'V1': {
        format: 'mp4',
        videoCodec: 'libx264',
        audioCodec: 'aac',
        extension: '.mp4'
    },
    'V2': {
        format: 'webm',
        videoCodec: 'libvpx-vp9',
        audioCodec: 'libopus',
        extension: '.webm'
    }
};

// Bitrate settings based on profile
const BITRATES = {
    'V1': {
        'P1': { video: '1000k', audio: '96k' },
        'P2': { video: '2500k', audio: '128k' },
        'P3': { video: '5000k', audio: '192k' }
    },
    'V2': {
        'P1': { video: '800k', audio: '96k' },
        'P2': { video: '2000k', audio: '128k' },
        'P3': { video: '4000k', audio: '160k' }
    }
};

/**
 * FFmpeg Processing - Fast, general-purpose video processing
 * Best for: Quick transcoding, standard quality
 */
export async function processFfmpeg(
    inputPath: string,
    outputPath: string,
    variant: string,
    profile: string,
    onProgress: (progress: number) => void
): Promise<void> {
    const resolution = RESOLUTIONS[profile as keyof typeof RESOLUTIONS];
    const codec = CODEC_SETTINGS[variant as keyof typeof CODEC_SETTINGS];
    const bitrate = BITRATES[variant as keyof typeof BITRATES][profile as keyof typeof BITRATES['V1']];

    return new Promise((resolve, reject) => {
        Ffmpeg(inputPath)
            // Video settings
            .size(`${resolution.width}x${resolution.height}`)
            .videoCodec(codec.videoCodec)
            .videoBitrate(bitrate.video)
            .fps(30)

            // Audio settings
            .audioCodec(codec.audioCodec)
            .audioBitrate(bitrate.audio)
            .audioChannels(2)

            // Output format
            .format(codec.format)

            // Quality settings
            .addOption('-preset', 'medium')  // Balanced speed/quality
            .addOption('-crf', '23')         // Constant Rate Factor (lower = better quality)

            // Progress tracking
            .on('progress', (progress: any) => {
                const percent = Math.min(99, Math.floor(progress.percent || 0));
                onProgress(percent);
            })

            // Success
            .on('end', () => {
                onProgress(100);
                console.log(`[FFmpeg] Processing complete: ${path.basename(outputPath)}`);
                resolve();
            })

            // Error handling
            .on('error', (err: any) => {
                console.error(`[FFmpeg] Error:`, err.message);
                reject(err);
            })

            // Start processing
            .save(outputPath);
    });
}

/**
 * HandBrake-style Processing - High-quality, film-optimized processing
 * Best for: Professional content, archival quality
 */
export async function processHandBrake(
    inputPath: string,
    outputPath: string,
    variant: string,
    profile: string,
    onProgress: (progress: number) => void
): Promise<void> {
    const resolution = RESOLUTIONS[profile as keyof typeof RESOLUTIONS];
    const codec = CODEC_SETTINGS[variant as keyof typeof CODEC_SETTINGS];
    const bitrate = BITRATES[variant as keyof typeof BITRATES][profile as keyof typeof BITRATES['V1']];

    return new Promise((resolve, reject) => {
        Ffmpeg(inputPath)
            // Video settings - HandBrake style (slower, better quality)
            .size(`${resolution.width}x${resolution.height}`)
            .videoCodec(codec.videoCodec)
            .videoBitrate(bitrate.video)
            .fps(30)

            // Audio settings
            .audioCodec(codec.audioCodec)
            .audioBitrate(bitrate.audio)
            .audioChannels(2)

            // Output format
            .format(codec.format)

            // HandBrake-style quality settings
            .addOption('-preset', 'slower')   // Slower but better quality
            .addOption('-crf', '20')          // Better quality (lower CRF)
            .addOption('-tune', 'film')       // Optimize for film content

            // Additional quality options
            .addOption('-profile:v', 'high')  // H.264 high profile
            .addOption('-level', '4.1')       // H.264 level

            // Progress tracking
            .on('progress', (progress: any) => {
                const percent = Math.min(99, Math.floor(progress.percent || 0));
                onProgress(percent);
            })

            // Success
            .on('end', () => {
                onProgress(100);
                console.log(`[HandBrake] Processing complete: ${path.basename(outputPath)}`);
                resolve();
            })

            // Error handling
            .on('error', (err: any) => {
                console.error(`[HandBrake] Error:`, err.message);
                reject(err);
            })

            // Start processing
            .save(outputPath);
    });
}

/**
 * MoviePy-style Processing - Simple, educational-focused processing
 * Best for: Simple videos, quick processing, educational content
 */
export async function processMoviePy(
    inputPath: string,
    outputPath: string,
    variant: string,
    profile: string,
    onProgress: (progress: number) => void
): Promise<void> {
    const resolution = RESOLUTIONS[profile as keyof typeof RESOLUTIONS];
    const codec = CODEC_SETTINGS[variant as keyof typeof CODEC_SETTINGS];
    const bitrate = BITRATES[variant as keyof typeof BITRATES][profile as keyof typeof BITRATES['V1']];

    return new Promise((resolve, reject) => {
        Ffmpeg(inputPath)
            // Video settings - MoviePy style (simple, straightforward)
            .size(`${resolution.width}x${resolution.height}`)
            .videoCodec(codec.videoCodec)
            .videoBitrate(bitrate.video)
            .fps(30)

            // Audio settings
            .audioCodec(codec.audioCodec)
            .audioBitrate(bitrate.audio)
            .audioChannels(2)

            // Output format
            .format(codec.format)

            // MoviePy-style settings (fast, simple)
            .addOption('-preset', 'fast')     // Faster processing
            .addOption('-crf', '25')          // Moderate quality

            // Progress tracking
            .on('progress', (progress: any) => {
                const percent = Math.min(99, Math.floor(progress.percent || 0));
                onProgress(percent);
            })

            // Success
            .on('end', () => {
                onProgress(100);
                console.log(`[MoviePy] Processing complete: ${path.basename(outputPath)}`);
                resolve();
            })

            // Error handling
            .on('error', (err: any) => {
                console.error(`[MoviePy] Error:`, err.message);
                reject(err);
            })

            // Start processing
            .save(outputPath);
    });
}

/**
 * Main processing function - routes to appropriate algorithm
 */
export async function processVideo(
    inputPath: string,
    variant: string,
    profile: string,
    algorithm: ProcessingAlgorithm,
    onProgress: (progress: number) => void
): Promise<string> {
    // Create output directory
    const outputDir = path.join(__dirname, '../../outputs');
    await fs.mkdir(outputDir, { recursive: true });

    // Generate output filename
    const inputFilename = path.basename(inputPath);
    const codec = CODEC_SETTINGS[variant as keyof typeof CODEC_SETTINGS];
    const outputFilename = `${path.parse(inputFilename).name}_${variant}_${profile}${codec.extension}`;
    const outputPath = path.join(outputDir, outputFilename);

    console.log(`[Processing] Algorithm: ${algorithm}, Variant: ${variant}, Profile: ${profile}`);
    console.log(`[Processing] Input: ${inputPath}`);
    console.log(`[Processing] Output: ${outputPath}`);

    // Route to appropriate processing algorithm
    try {
        switch (algorithm) {
            case 'ffmpeg':
                await processFfmpeg(inputPath, outputPath, variant, profile, onProgress);
                break;
            case 'handbrake':
                await processHandBrake(inputPath, outputPath, variant, profile, onProgress);
                break;
            case 'moviepy':
                await processMoviePy(inputPath, outputPath, variant, profile, onProgress);
                break;
            default:
                throw new Error(`Unknown processing algorithm: ${algorithm}`);
        }

        return outputFilename;
    } catch (error: any) {
        console.error(`[Processing] Failed with ${algorithm}:`, error.message);
        throw error;
    }
}

/**
 * Get algorithm description for UI
 */
export function getAlgorithmInfo(algorithm: ProcessingAlgorithm) {
    const info = {
        'ffmpeg': {
            name: 'FFmpeg (Standard)',
            description: 'Fast, general-purpose video processing',
            speed: 'Fast',
            quality: 'Good',
            bestFor: 'Quick transcoding, standard quality'
        },
        'handbrake': {
            name: 'HandBrake (Quality)',
            description: 'High-quality, film-optimized processing',
            speed: 'Slower',
            quality: 'Excellent',
            bestFor: 'Professional content, archival quality'
        },
        'moviepy': {
            name: 'MoviePy (Simple)',
            description: 'Simple, straightforward processing',
            speed: 'Moderate',
            quality: 'Good',
            bestFor: 'Simple videos, educational content'
        }
    };

    return info[algorithm];
}
