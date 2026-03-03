/**
 * Project Search Filters Interface
 */
export interface ProjectSearchFilters {
    keyword?: string;
    category?: string;
    subcategory?: string;
    plotSize?: string;
    floors?: number;
    facing?: string;
    style?: string;
    isFeatured?: boolean;
    isTrending?: boolean;
    isLoved?: boolean;
    isInterior?: boolean;
    page?: number;
    pageSize?: number;
}
