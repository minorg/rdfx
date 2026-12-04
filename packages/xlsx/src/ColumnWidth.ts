import type { Maybe } from "purify-ts";

export interface ColumnWidth {
  /**
   * Column width in "characters".
   */
  readonly characters: Maybe<number>;

  /**
   * Column width in pixels.
   */
  readonly px: Maybe<number>;
}
