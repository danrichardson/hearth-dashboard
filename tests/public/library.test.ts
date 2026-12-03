import { describe, expect, it } from "vitest";
import { byName, isSingle, letterOf, letterStarts, libCells, sortName } from "../../src/model/ma";

const album = (name: string, by: string, version = "", n = 1) => ({ media_type: "album", uri: `library://album/${n}`, name, version, image: null, artists: [{ name: by }] });

describe("the library", () => {
  it("4A: a single or an EP is not among albums, by its version or its name", () => {
    expect(isSingle({ name: "Juice", version: "Single" })).toBe(true);
    expect(isSingle({ name: "Liquor Store - Single" })).toBe(true);
    expect(isSingle({ name: "Gemini Rights - EP" })).toBe(true);
    expect(isSingle({ name: "Single Ladies", version: "" })).toBe(false);
    const cells = libCells("album", [album("", "trance[]control", "Non-Album Tracks", 1), album("Mud", "Remi Wolf", "", 2), album("Juice", "Remi Wolf", "Single", 3), album("Mud", "Remi Wolf", "", 4)]);
    expect(cells.map((c) => [c.name, c.ma?.by, c.id])).toEqual([["Mud", "Remi Wolf", "library://album/2"]]);
  });
  it("songs keep their singles; an artist has no second line", () => {
    expect(libCells("track", [{ uri: "library://track/1", name: "Juice", version: "Single", artists: [{ name: "Lizzo" }] }]).map((c) => c.ma?.by)).toEqual(["Lizzo"]);
    expect(libCells("artist", [{ uri: "library://artist/1", name: "The Cure", artists: [] }]).map((c) => c.ma?.by)).toEqual([""]);
  });
  it("2A: by name without The, A or An; a digit or a sign is #, first", () => {
    expect(sortName("The Head On the Door")).toBe("head on the door");
    expect(letterOf("The Cure")).toBe("C");
    expect(letterOf("A Rush of Blood")).toBe("R");
    expect(letterOf("1989")).toBe("#");
    expect(letterOf("\u00f7")).toBe("#");
    const names = ["Zooropa", "the Cure Essentials", "1989", "Abbey Road", "abba gold", "Broken", "107 Steps"];
    const sorted = byName(names.map((name) => ({ name, id: name, kind: null })));
    expect(sorted.map((x) => x.name)).toEqual(["107 Steps", "1989", "abba gold", "Abbey Road", "Broken", "the Cure Essentials", "Zooropa"]);
  });
  it("2A: each letter starts at its first name; one with none at the next letter's", () => {
    const sorted = byName(["1989", "Abbey Road", "Broken", "Disintegration", "Zooropa"].map((name) => ({ name, id: name, kind: null })));
    const at = letterStarts(sorted);
    expect([at["#"], at["A"], at["B"], at["C"], at["D"], at["E"], at["Z"]]).toEqual([0, 1, 2, 3, 3, 4, 4]);
    expect(letterStarts([])["A"]).toBe(0);
  });
});
