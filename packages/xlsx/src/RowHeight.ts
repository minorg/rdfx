import type { Maybe } from "purify-ts";

export interface RowHeight {
  /**
   * Row height in pixels.
   */
  readonly px: Maybe<number>;

  /**
   * Row height in points.
   */
  readonly pt: Maybe<number>;
}
