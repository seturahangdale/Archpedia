export interface Project {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  description: string;
  plotSize?: string;
  floors?: number;
  facing?: string;
  style?: string;

  // Media - Rich Schema matching Folder Structure
  images: ProjectImages;
  imagePath?: string; // Relative path to uploaded image (e.g., /uploads/projects/abc123.jpg)

  // Files
  cadFile?: string; // .dwg
  maxFile?: string; // .max
  elevationFile?: string; // .pdf/image
  sampleFile?: string; // .pdf or .zip sample

  // Flags
  isFeatured: boolean;
  isTrending: boolean;
  isLoved: boolean;
  isInterior: boolean;
  isVisibleToUser: boolean;

  code?: string; // Project Code e.g. "RES-001"
  createdAt: string;
}

export interface ProjectImages {
  main: string;
  floorPlan?: string[];
  elevation3D?: string[];
  floorPlan3D?: string[];
  interior?: string[];
  siteView?: string[];
}

export type CategoryType = string;

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imagePath?: string;
  isVisibleHome: boolean;
  subcategories: Subcategory[];
}

export interface Subcategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  categoryId: string;
  imagePath?: string;
}

export interface LeadForm {
  name: string;
  email: string;
  phone: string;
  plotSize?: string;
  requirement: string;
  projectCode?: string;
  timestamp: string;
}

export interface FilterOptions {
  plotArea?: string[];
  floors?: number[];
  facing?: string[];
  style?: string[];
  category?: string[];
  subcategory?: string[];
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
