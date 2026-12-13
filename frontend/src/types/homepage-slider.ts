export interface HomepageSlide {
  id: string;
  imageId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  isActive: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResolvedHomepageSlide extends HomepageSlide {
  objectUrl: string;
}

export interface SliderDraftSlide extends HomepageSlide {
  /** Local object URL used for admin preview before and after saving. */
  previewUrl: string;
  /** Present when the slide has a newly uploaded or replaced file not yet committed to IndexedDB. */
  pendingBlob?: Blob;
  /** True when this slide's file was newly added or replaced in the current unsaved session. */
  hasPendingFile?: boolean;
}

export interface SliderStats {
  total: number;
  active: number;
  inactive: number;
}
