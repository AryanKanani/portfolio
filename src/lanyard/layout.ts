export const cardSize = { width: 320, height: 416, radius: 10 }
export const halfHeight = 1.54
export const halfWidth = (halfHeight * cardSize.width) / cardSize.height
export const attachmentOffset = 0.16
export const attach = halfHeight + attachmentOffset
export const segmentLength = 0.39
export const anchorHeight = 2.28
export const suspension = Array.from(
  { length: 4 },
  (_, index) => anchorHeight - index * segmentLength,
)
export const minimumFrameWidth = 2.95
export const sidePadding = 0.3
export const bottomPadding = 0.18

const topDrop = 3 * segmentLength + attachmentOffset
const frameHeight = topDrop + 2 * halfHeight + bottomPadding
const widthRatio = (2 * halfWidth) / minimumFrameWidth

// The CSS preview occupies the same rectangle as the settled WebGL card.
export const fallbackPlacement = {
  '--still-width': `min(calc((100cqw + 2 * var(--scene-gutter)) * ${widthRatio}), ${(200 * halfWidth) / frameHeight}cqh)`,
  '--still-top': `calc(var(--still-width) * ${topDrop / (2 * halfWidth)})`,
}
