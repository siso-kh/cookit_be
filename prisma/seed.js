'use strict';

/**
 * Seeds a starter recipe catalogue.
 *
 * Idempotent: recipes are matched by title, so re-running only inserts the
 * ones that are missing and never touches user data (favorites, pantry,
 * meal plans or shopping items).
 *
 *   npm run seed
 */

const prisma = require('../src/config/prisma');

const image = (slug) => `https://picsum.photos/seed/cookit-${slug}/800/600`;

const recipes = [
  {
    title: 'Fluffy Buttermilk Pancakes',
    description:
      'Tall, soft pancakes with a hint of vanilla. The batter comes together in one bowl and is ready before the pan is hot.',
    imageUrl: image('pancakes'),
    prepTime: 20,
    category: 'Breakfast',
    steps: [
      'Whisk the flour, sugar, baking powder and salt in a large bowl.',
      'Beat the buttermilk, eggs, melted butter and vanilla in a jug.',
      'Pour the wet mix into the dry mix and stir just until combined; lumps are fine.',
      'Rest the batter for 5 minutes while a non-stick pan heats over medium heat.',
      'Cook ladlefuls for 2 minutes, flip when bubbles pop, and cook 1 minute more.',
      'Stack and serve with maple syrup and butter.',
    ],
    ingredients: [
      { name: 'All-purpose flour', quantity: 250, unit: 'g' },
      { name: 'Buttermilk', quantity: 350, unit: 'ml' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Sugar', quantity: 2, unit: 'tbsp' },
      { name: 'Baking powder', quantity: 2, unit: 'tsp' },
      { name: 'Melted butter', quantity: 40, unit: 'g' },
      { name: 'Vanilla extract', quantity: 1, unit: 'tsp' },
      { name: 'Salt', quantity: 0.5, unit: 'tsp' },
    ],
  },
  {
    title: 'Avocado Toast with Poached Egg',
    description:
      'Sourdough toast, lemony crushed avocado and a runny poached egg. A five-minute breakfast that still feels like a treat.',
    imageUrl: image('avocado-toast'),
    prepTime: 10,
    category: 'Breakfast',
    steps: [
      'Toast two slices of sourdough until crisp.',
      'Mash the avocado with lemon juice, salt and chilli flakes.',
      'Bring a pan of water to a gentle simmer and add a splash of vinegar.',
      'Swirl the water, slide in the egg and poach for 3 minutes.',
      'Spread the avocado on the toast and top with the drained egg.',
    ],
    ingredients: [
      { name: 'Sourdough bread', quantity: 2, unit: 'slices' },
      { name: 'Ripe avocado', quantity: 1, unit: 'pcs' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
      { name: 'Lemon juice', quantity: 1, unit: 'tsp' },
      { name: 'Chilli flakes', quantity: 0.5, unit: 'tsp' },
      { name: 'Salt', quantity: 1, unit: 'pinch' },
    ],
  },
  {
    title: 'Greek Salad',
    description:
      'Crunchy cucumber, sweet tomatoes, red onion and salty feta with a simple oregano dressing. Best made right before serving.',
    imageUrl: image('greek-salad'),
    prepTime: 15,
    category: 'Lunch',
    steps: [
      'Cut the tomatoes into wedges and the cucumber into thick half-moons.',
      'Thinly slice the red onion and soak it in cold water for 5 minutes.',
      'Combine the vegetables with the olives in a wide bowl.',
      'Whisk the olive oil, red wine vinegar, oregano and salt.',
      'Toss with the dressing and crumble the feta over the top.',
    ],
    ingredients: [
      { name: 'Tomatoes', quantity: 4, unit: 'pcs' },
      { name: 'Cucumber', quantity: 1, unit: 'pcs' },
      { name: 'Red onion', quantity: 0.5, unit: 'pcs' },
      { name: 'Kalamata olives', quantity: 80, unit: 'g' },
      { name: 'Feta cheese', quantity: 120, unit: 'g' },
      { name: 'Olive oil', quantity: 3, unit: 'tbsp' },
      { name: 'Red wine vinegar', quantity: 1, unit: 'tbsp' },
      { name: 'Dried oregano', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    title: 'Chicken Caesar Wrap',
    description:
      'Grilled chicken, crisp romaine and a tangy yoghurt Caesar dressing rolled into a soft tortilla. Great for lunches on the go.',
    imageUrl: image('caesar-wrap'),
    prepTime: 25,
    category: 'Lunch',
    steps: [
      'Season the chicken breast with salt, pepper and paprika.',
      'Grill for 6 minutes per side, rest for 5 minutes, then slice.',
      'Mix the yoghurt, lemon juice, mustard, grated garlic and anchovy paste.',
      'Toss the shredded romaine with the dressing and parmesan.',
      'Fill the tortillas with lettuce, chicken and croutons, then roll tightly.',
    ],
    ingredients: [
      { name: 'Chicken breast', quantity: 2, unit: 'pcs' },
      { name: 'Romaine lettuce', quantity: 1, unit: 'head' },
      { name: 'Greek yoghurt', quantity: 100, unit: 'g' },
      { name: 'Parmesan', quantity: 30, unit: 'g' },
      { name: 'Lemon juice', quantity: 1, unit: 'tbsp' },
      { name: 'Dijon mustard', quantity: 1, unit: 'tsp' },
      { name: 'Garlic', quantity: 1, unit: 'clove' },
      { name: 'Tortilla wraps', quantity: 4, unit: 'pcs' },
    ],
  },
  {
    title: 'Creamy Tomato Pasta',
    description:
      'A weeknight pasta with a silky tomato and cream sauce, finished with basil and a shower of parmesan.',
    imageUrl: image('tomato-pasta'),
    prepTime: 25,
    category: 'Dinner',
    steps: [
      'Boil the pasta in well-salted water until al dente.',
      'Soften the diced onion and garlic in olive oil over medium heat.',
      'Add the tomato passata, sugar, salt and pepper and simmer for 10 minutes.',
      'Stir in the cream and a handful of basil leaves.',
      'Drain the pasta, toss it through the sauce and serve with parmesan.',
    ],
    ingredients: [
      { name: 'Penne pasta', quantity: 300, unit: 'g' },
      { name: 'Tomato passata', quantity: 400, unit: 'g' },
      { name: 'Heavy cream', quantity: 120, unit: 'ml' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Garlic', quantity: 2, unit: 'clove' },
      { name: 'Fresh basil', quantity: 10, unit: 'leaves' },
      { name: 'Parmesan', quantity: 40, unit: 'g' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    title: 'Lemon Herb Roast Chicken',
    description:
      'A whole chicken roasted with lemon, garlic and thyme until the skin is golden and the juices run clear.',
    imageUrl: image('roast-chicken'),
    prepTime: 90,
    category: 'Dinner',
    steps: [
      'Heat the oven to 200°C and pat the chicken dry.',
      'Rub it all over with butter, salt and pepper.',
      'Stuff the cavity with lemon halves, garlic and thyme.',
      'Roast for 75 minutes, basting once, until the juices run clear.',
      'Rest for 10 minutes under foil before carving.',
    ],
    ingredients: [
      { name: 'Whole chicken', quantity: 1.5, unit: 'kg' },
      { name: 'Lemon', quantity: 1, unit: 'pcs' },
      { name: 'Garlic', quantity: 4, unit: 'clove' },
      { name: 'Fresh thyme', quantity: 6, unit: 'sprigs' },
      { name: 'Butter', quantity: 40, unit: 'g' },
      { name: 'Salt', quantity: 1, unit: 'tbsp' },
      { name: 'Black pepper', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    title: 'Spicy Chickpea Curry',
    description:
      'A one-pot vegan curry with chickpeas, coconut milk and spinach. Ready in half an hour and better the next day.',
    imageUrl: image('chickpea-curry'),
    prepTime: 30,
    category: 'Vegetarian',
    steps: [
      'Fry the diced onion in oil until soft, then add the garlic and ginger.',
      'Stir in the curry powder, cumin and chilli and cook for 1 minute.',
      'Add the chopped tomatoes and chickpeas and simmer for 15 minutes.',
      'Pour in the coconut milk and warm through without boiling.',
      'Fold in the spinach until wilted and serve with rice.',
    ],
    ingredients: [
      { name: 'Chickpeas', quantity: 800, unit: 'g' },
      { name: 'Coconut milk', quantity: 400, unit: 'ml' },
      { name: 'Chopped tomatoes', quantity: 400, unit: 'g' },
      { name: 'Onion', quantity: 1, unit: 'pcs' },
      { name: 'Garlic', quantity: 3, unit: 'clove' },
      { name: 'Fresh ginger', quantity: 20, unit: 'g' },
      { name: 'Curry powder', quantity: 2, unit: 'tbsp' },
      { name: 'Baby spinach', quantity: 150, unit: 'g' },
    ],
  },
  {
    title: 'Garlic Butter Shrimp',
    description:
      'Plump shrimp seared in garlic butter with lemon and parsley. Serve with crusty bread to catch every drop.',
    imageUrl: image('garlic-shrimp'),
    prepTime: 15,
    category: 'Dinner',
    steps: [
      'Peel and devein the shrimp and pat them dry.',
      'Melt the butter in a wide pan and add the sliced garlic.',
      'Sear the shrimp for 90 seconds per side until pink.',
      'Squeeze over the lemon juice and toss with parsley and chilli.',
      'Serve immediately with bread or rice.',
    ],
    ingredients: [
      { name: 'Shrimp', quantity: 500, unit: 'g' },
      { name: 'Butter', quantity: 50, unit: 'g' },
      { name: 'Garlic', quantity: 4, unit: 'clove' },
      { name: 'Lemon', quantity: 1, unit: 'pcs' },
      { name: 'Fresh parsley', quantity: 15, unit: 'g' },
      { name: 'Chilli flakes', quantity: 0.5, unit: 'tsp' },
    ],
  },
  {
    title: 'Chocolate Chip Cookies',
    description:
      'Chewy centres, crisp edges and pools of dark chocolate. Chilling the dough is the only hard part.',
    imageUrl: image('cookies'),
    prepTime: 40,
    category: 'Dessert',
    steps: [
      'Cream the softened butter with both sugars until pale.',
      'Beat in the egg and vanilla.',
      'Fold in the flour, baking soda and salt, then the chocolate chips.',
      'Chill the dough for 20 minutes and heat the oven to 180°C.',
      'Scoop onto lined trays and bake for 11 minutes until the edges set.',
      'Cool on the tray for 5 minutes before moving.',
    ],
    ingredients: [
      { name: 'Butter', quantity: 170, unit: 'g' },
      { name: 'Brown sugar', quantity: 150, unit: 'g' },
      { name: 'Caster sugar', quantity: 100, unit: 'g' },
      { name: 'Egg', quantity: 1, unit: 'pcs' },
      { name: 'Plain flour', quantity: 280, unit: 'g' },
      { name: 'Dark chocolate chips', quantity: 200, unit: 'g' },
      { name: 'Baking soda', quantity: 1, unit: 'tsp' },
      { name: 'Vanilla extract', quantity: 2, unit: 'tsp' },
    ],
  },
  {
    title: 'Overnight Oats with Berries',
    description:
      'Rolled oats soaked in yoghurt and milk with chia seeds, topped with berries and honey. Breakfast is done before bed.',
    imageUrl: image('overnight-oats'),
    prepTime: 5,
    category: 'Snack',
    steps: [
      'Stir the oats, chia seeds, yoghurt and milk together in a jar.',
      'Sweeten with honey and add a pinch of salt.',
      'Seal and refrigerate overnight.',
      'Top with berries and a spoon of yoghurt before eating.',
    ],
    ingredients: [
      { name: 'Rolled oats', quantity: 60, unit: 'g' },
      { name: 'Greek yoghurt', quantity: 100, unit: 'g' },
      { name: 'Milk', quantity: 100, unit: 'ml' },
      { name: 'Chia seeds', quantity: 1, unit: 'tbsp' },
      { name: 'Mixed berries', quantity: 80, unit: 'g' },
      { name: 'Honey', quantity: 1, unit: 'tsp' },
    ],
  },
];

const main = async () => {
  let created = 0;
  let skipped = 0;

  for (const recipe of recipes) {
    const existing = await prisma.recipe.findFirst({ where: { title: recipe.title } });

    if (existing) {
      skipped += 1;
      continue;
    }

    await prisma.recipe.create({
      data: {
        title: recipe.title,
        description: recipe.description,
        imageUrl: recipe.imageUrl,
        prepTime: recipe.prepTime,
        category: recipe.category,
        steps: recipe.steps,
        ingredients: { create: recipe.ingredients },
      },
    });

    created += 1;
  }

  console.log(`Seed complete: ${created} recipe(s) created, ${skipped} already present.`);
};

main()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
