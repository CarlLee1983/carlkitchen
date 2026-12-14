import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";
import { parse } from "yaml";
import { parseRecipe } from "../src/content-checks/recipes.ts";

function ingredients(id: string) {
  const data = parse(
    readFileSync(
      new URL(`../content/recipes/${id}/recipe.yaml`, import.meta.url),
      "utf8",
    ),
  );
  const recipe = parseRecipe(id, data);
  assert.deepEqual(recipe.issues, []);
  assert.ok(recipe.data);
  return recipe.data.ingredients;
}

it("蔥油餅麵糰保留原方的麵粉、鹽、糖和溫水用量", () => {
  assert.deepEqual(
    ingredients("scallion-pancake-dough").map(({ name, amount }) => [
      name,
      amount?.value,
      amount?.unit,
    ]),
    [
      ["中筋麵粉", 600, "g"],
      ["鹽", 5, "g"],
      ["細砂糖", 30, "g"],
      ["溫水", 380, "ml"],
    ],
  );
});

it("胡椒蝦的一台斤換算成 600 g，不把未秤重的調味寫成克數", () => {
  const [prawns, ...seasonings] = ingredients("black-pepper-prawns");
  assert.equal(prawns?.name, "泰國蝦");
  assert.deepEqual(prawns?.amount, { value: 600, unit: "g" });
  assert.deepEqual(
    seasonings.map(({ name, amount, group, note }) => [
      name,
      amount,
      group,
      note,
    ]),
    [
      ["鹽", undefined, "調味", "少許"],
      ["味素", undefined, "調味", "少許"],
      ["胡椒粉", undefined, "調味", "少許"],
      ["肉桂粉", undefined, "調味", "少許"],
      ["辣椒粉", undefined, "調味", "少許"],
      ["米酒", undefined, "調味", undefined],
    ],
  );
});
