// shared/components/image-viewer/image-viewer.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-viewer.component.html',
  styleUrls: ['./image-viewer.component.css']
})
export class ImageViewerComponent {
  @Input() imageUrl: string = '';
  @Input() title: string = 'Image Viewer';
  @Output() close = new EventEmitter<void>();

  zoomLevel: number = 1;
  rotation: number = 0;

  zoomIn(): void {
    this.zoomLevel = Math.min(this.zoomLevel + 0.25, 3);
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(this.zoomLevel - 0.25, 0.5);
  }

  resetZoom(): void {
    this.zoomLevel = 1;
  }

  rotate(): void {
    this.rotation = (this.rotation + 90) % 360;
  }

  download(): void {
    const link = document.createElement('a');
    link.href = this.imageUrl;
    link.download = this.title || 'image';
    link.click();
  }

  onClose(): void {
    this.close.emit();
  }
}