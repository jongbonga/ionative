import { CSSType, GridLayout, Image, type View } from '@nativescript/core';

/** Clips its child (usually an `<Image>`) to a 48pt circle (`IonAvatar`) or square (`IonThumbnail`), as Ionic does. */
abstract class ClippedImage extends GridLayout {
  constructor(className: string, radius: number) {
    super();
    this.cssClasses.add(className);
    this.width = this.height = 48;
    this.borderRadius = radius;
    this.clipToBounds = true;
    this.verticalAlignment = 'middle';
    this.horizontalAlignment = 'left';
  }

  _registerLayoutChild(child: View) {
    super._registerLayoutChild(child);
    if (child instanceof Image) child.stretch = 'aspectFill';
    // Android doesn't clip children to a rounded parent: round the child too.
    child.borderRadius = this.borderRadius;
  }
}

@CSSType('IonAvatar')
export class IonAvatar extends ClippedImage {
  constructor() {
    super('ion-avatar', 24);
  }
}

@CSSType('IonThumbnail')
export class IonThumbnail extends ClippedImage {
  constructor() {
    super('ion-thumbnail', 0);
  }
}
