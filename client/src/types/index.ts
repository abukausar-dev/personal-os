export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
    details?: unknown;
}

export interface DailyGoalsDTO {
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
}

export interface SafeUserDTO {
    id: string;
    name: string;
    email: string;
    dailyGoals: DailyGoalsDTO;
    createdAt: string;
    updatedAt: string;
}

export interface DailyLogDTO {
    id: string;
    userId: string;
    date: string;
    waterCups: number;
    sleepHours: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    oneLine: string;
    brainDump: string;
    completionScore: number;
    createdAt: string;
    updatedAt: string;
}

export interface DailyLogHistoryItemDTO {
    date: string;
    sleepHours: number;
    waterCups: number;
    moveMinutes: number;
    readingPages: number;
    energy: number;
    completionScore: number;
}

export interface DailyLogHistoryDTO {
    days: number;
    endDate: string;
    averageSleepHours: number;
    entries: DailyLogHistoryItemDTO[];
}

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapEntryDTO {
    date: string;
    score: number;
    level: HeatmapLevel;
}

export interface YearlyHeatmapDTO {
    year: number;
    entries: HeatmapEntryDTO[];
}

export interface HabitDTO {
    id: string;
    userId: string;
    title: string;
    color: string;
    icon: string;
    order: number;
    archived: boolean;
    completedDates: string[];
    completedOnDate: boolean;
    currentStreak: number;
    longestStreak: number;
    createdAt: string;
    updatedAt: string;
}

export interface HabitSummaryDTO {
    date: string;
    completedToday: number;
    totalActive: number;
    activeStreak: number;
    longestStreak: number;
}

export interface HabitsListDTO {
    habits: HabitDTO[];
    summary: HabitSummaryDTO;
}

export interface ToggleHabitDTO {
    habit: HabitDTO;
    summary: HabitSummaryDTO;
}

export type TaskBucket = "today" | "list";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskDTO {
    id: string;
    userId: string;
    title: string;
    completed: boolean;
    bucket: TaskBucket;
    date: string | null;
    timeLabel: string;
    priority: TaskPriority;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export type TimeBlockCategory =
    | "deep-work"
    | "meeting"
    | "health"
    | "personal"
    | "admin";

export type TimeBlockColor = "amber" | "blue" | "emerald" | "violet" | "rose";

export interface TimeBlockDTO {
    id: string;
    userId: string;
    title: string;
    date: string;
    startMinutes: number;
    durationMinutes: number;
    category: TimeBlockCategory;
    color: TimeBlockColor;
    completed: boolean;
    taskId: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface WeekTimeBlocksDTO {
    weekStart: string;
    weekEnd: string;
    blocks: TimeBlockDTO[];
}

export interface LifeWheelCategoryDTO {
    key: string;
    label: string;
    score: number;
    notes: string;
}

export interface LifeWheelDTO {
    id: string;
    userId: string;
    year: number;
    categories: LifeWheelCategoryDTO[];
    averageScore: number;
    createdAt: string;
    updatedAt: string;
}

export type MindMapAccent = "amber" | "blue" | "emerald" | "violet" | "rose";

export interface MindMapNodeDTO {
    id: string;
    type: string;
    position: { x: number; y: number };
    data: {
        label: string;
        notes: string;
        accent: MindMapAccent;
        completed: boolean;
    };
}

export interface MindMapEdgeDTO {
    id: string;
    source: string;
    target: string;
    animated: boolean;
}

export interface MindMapDTO {
    id: string;
    userId: string;
    title: string;
    nodes: MindMapNodeDTO[];
    edges: MindMapEdgeDTO[];
    viewport: { x: number; y: number; zoom: number };
    createdAt: string;
    updatedAt: string;
}

export interface MindMapListItemDTO {
    id: string;
    title: string;
    nodeCount: number;
    edgeCount: number;
    createdAt: string;
    updatedAt: string;
}
