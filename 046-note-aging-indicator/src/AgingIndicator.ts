export interface AgingConfig {
    threshold30: number;
    threshold90: number;
    threshold180: number;
}

export const DEFAULT_CONFIG: AgingConfig = {
    threshold30: 30,
    threshold90: 90,
    threshold180: 180
};

export function getAgingClass(mtime: number, config: AgingConfig = DEFAULT_CONFIG): string | null {
    const now = Date.now();
    const diffMs = now - mtime;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays >= config.threshold180) {
        return 'aging-180';
    } else if (diffDays >= config.threshold90) {
        return 'aging-90';
    } else if (diffDays >= config.threshold30) {
        return 'aging-30';
    }
    return null;
}
