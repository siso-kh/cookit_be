'use strict';

/**
 * Whitelists what a recipe response may contain and shapes its relations, so
 * every endpoint returns the same recipe object.
 */
const toPublicRecipe = (recipe) => ({
  id: recipe.id,
  title: recipe.title,
  description: recipe.description,
  imageUrl: recipe.imageUrl,
  prepTime: recipe.prepTime,
  category: recipe.category,
  steps: recipe.steps,
  createdAt: recipe.createdAt,
  ingredients: (recipe.ingredients || []).map((ingredient) => ({
    id: ingredient.id,
    name: ingredient.name,
    quantity: ingredient.quantity,
    unit: ingredient.unit,
  })),
});

module.exports = toPublicRecipe;
