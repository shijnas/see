export interface IpcChannels {
  'window:minimize': void;
  'window:maximize': void;
  'window:close': void;
  'app:get-version': string;
  'app:get-platform': string;
  'file:select-image': string[];
  'file:select-video': string[];
  'file:select-directory': string | null;
  'file:save-dialog': string | null;
  'shell:open-path': string;
  'shell:open-external': void;
  'backend:get-status': { running: boolean; port: number };
}
