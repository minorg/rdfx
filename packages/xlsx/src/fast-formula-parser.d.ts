declare module "fast-formula-parser" {
  class FormulaParser {
    static MAX_ROW: number;
    static MAX_COLUMN: number;
  }

  namespace FormulaParser {
    interface Position {
      sheet: string;
      row: number;
      col: number;
    }

    type CellRef =
      | { sheet?: string; row: number; col: number }
      | { sheet?: string; from: Position; to: Position };

    class DepParser {
      constructor(options?: {
        onVariable?: (name: string) => CellRef | null;
      });
      parse(formula: string, position: Position): CellRef[];
    }
  }

  export = FormulaParser;
}
