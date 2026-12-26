import { type Request, type Response } from 'express';
import * as dailyLogService from './dailyLog.service.js';

// আজকের তারিখ YYYY-MM-DD ফরম্যাটে বের করার ছোট হেল্পার
function getTodayDate(): string {
    return new Date().toISOString().slice(0, 10);
}

export async function getDailyLog(req: Request, res: Response): Promise<void> {
    try {
        const date = (req.query.date as string) || getTodayDate();
        const data = await dailyLogService.getOrCreateDailyLog(date);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch daily log',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}

export async function updateDailyLog(req: Request, res: Response): Promise<void> {
    try {
        const date = (req.query.date as string) || getTodayDate();
        const updatedData = await dailyLogService.updateDailyLogByDate(date, req.body);

        res.status(200).json({
            success: true,
            message: 'Daily log updated',
            data: updatedData,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Failed to update daily log',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}