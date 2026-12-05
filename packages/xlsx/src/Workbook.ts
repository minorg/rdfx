import { type Logger, nopLogger } from "@rdfx/logger";
import FastFormulaParser from "fast-formula-parser";
import { sha256 } from "js-sha256";
import { Either, Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import * as xlsx from "xlsx";

import type { Cell } from "./Cell.js";
import type { CellAddress } from "./CellAddress.js";
import { Worksheet } from "./Worksheet.js";

export class Workbook {
  private readonly delegate: xlsx.WorkBook;
  private readonly depParser = new FastFormulaParser.DepParser();

  readonly logger: Logger;

  constructor({
    delegate,
    logger,
  }: { delegate: xlsx.WorkBook; logger: Logger }) {
    this.delegate = delegate;
    this.logger = logger;
  }

  @Memoize()
  get cells(): readonly Cell[] {
    return [...this.cellsByAddress.values()];
  }

  @Memoize()
  get cellsByAddress(): ReadonlyMap<string, Cell> {
    const cellsByAddress = new Map<string, Cell>();
    for (const worksheet of this.worksheets) {
      for (const cell of worksheet.cells) {
        invariant(
          !cellsByAddress.has(cell.address.string),
          cell.address.string,
        );
        cellsByAddress.set(cell.address.string, cell);
      }
    }
    return cellsByAddress;
  }

  /**
   * SHA-256 sha256 hex digest of this workbook.
   */
  @Memoize()
  get sha256(): string {
    const hasher = sha256.create();
    for (const worksheet of this.worksheets) {
      hasher.update(worksheet.sha256);
    }
    return hasher.hex();
  }

  @Memoize()
  get worksheets(): readonly Worksheet[] {
    return Object.entries(this.delegate.Sheets).map(
      ([name, worksheet], index) =>
        new Worksheet({
          definedNames: this.delegate.Workbook?.Names ?? [],
          delegate: worksheet,
          depParser: this.depParser,
          hidden: (this.delegate.Workbook?.Sheets?.[index]?.Hidden ?? 0) !== 0,
          index,
          logger: this.logger,
          name,
          workbook: this,
        }),
    );
  }

  static read(
    data: Uint8Array,
    options?: {
      logger?: Logger;
      parsingOptions?: Omit<xlsx.ParsingOptions, "type">;
    },
  ): Either<Error, Workbook> {
    const parsingOptions = options?.parsingOptions ?? {
      cellDates: true,
      cellFormula: true,
      cellNF: true,
      cellStyles: true,
      sheetStubs: true,
    };

    return Either.encase(() => {
      return new Workbook({
        delegate: xlsx.read(data, parsingOptions),
        logger: options?.logger ?? nopLogger,
      });
    });
  }

  cell(address: CellAddress): Maybe<Cell> {
    return Maybe.fromNullable(this.cellsByAddress.get(address.string));
  }

  toUint8Array(bookType: xlsx.BookType): Uint8Array {
    return new Uint8Array(
      xlsx.write(this.delegate, {
        bookType: bookType,
        type: "array",
      }),
    );
  }

  worksheet(nameOrNumber: number | string): Maybe<Worksheet> {
    switch (typeof nameOrNumber) {
      case "number":
        return Maybe.fromNullable(this.worksheets[nameOrNumber]);
      case "string":
        return Maybe.fromNullable(
          this.worksheets.find((worksheet) => worksheet.name === nameOrNumber),
        );
    }
  }
}

export namespace Workbook {
  export class Builder {
    private readonly delegate: xlsx.WorkBook = xlsx.utils.book_new();

    addWorksheet(worksheetBuilder: Worksheet.Builder): this {
      xlsx.utils.book_append_sheet(
        this.delegate,
        worksheetBuilder.build(),
        worksheetBuilder.name,
      );
      return this;
    }

    build(options?: { logger: Logger }): Workbook {
      return new Workbook({
        delegate: this.delegate,
        logger: options?.logger ?? nopLogger,
      });
    }
  }

  export namespace Builder {}
}
