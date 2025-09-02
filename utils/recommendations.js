import productsData from '../data/products.json';
import usersData from '../data/users.json';

/*
  Original heuristic implementation (kept for reference):

  export const generateRecommendations = (user, currentProduct = null) => {
    ...original code...
  };

  export const getCoPurchaseSuggestions = (purchasedProducts) => {
    ...original code...
  };

  The new implementation below replaces the heuristics with a TF-IDF item-item
  similarity hybrid that also incorporates explicit suggestions and popularity.
*/

// --- Helpers for TF-IDF and vector math ---
const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
};

const buildTfIdf = (products) => {
  const docs = {};
  const df = new Map();
  const N = Object.keys(products).length;

  // Build term frequencies and document frequencies
  Object.entries(products).forEach(([key, val]) => {
    const tokens = tokenize(val.description || '');
    const tf = {};
    tokens.forEach((t) => {
      tf[t] = (tf[t] || 0) + 1;
    });
    const len = tokens.length || 1;
    // normalize TF
    Object.keys(tf).forEach((t) => (tf[t] = tf[t] / len));
    docs[key] = tf;

    const seen = new Set();
    Object.keys(tf).forEach((t) => {
      if (!seen.has(t)) {
        df.set(t, (df.get(t) || 0) + 1);
        seen.add(t);
      }
    });
  });

  // IDF
  const idf = {};
  df.forEach((count, term) => {
    idf[term] = Math.log((N + 1) / (count + 1)) + 1; // smoothed IDF
  });

  // Build TF-IDF vectors
  const vectors = {};
  Object.entries(docs).forEach(([key, tf]) => {
    const vec = {};
    Object.keys(tf).forEach((t) => {
      vec[t] = tf[t] * (idf[t] || 0);
    });
    vectors[key] = vec;
  });

  return vectors;
};

const dot = (a, b) => {
  let s = 0;
  for (const k in a) {
    if (b[k]) s += a[k] * b[k];
  }
  return s;
};

const norm = (a) => Math.sqrt(Object.values(a).reduce((sum, v) => sum + v * v, 0));

const cosine = (a, b) => {
  const na = norm(a);
  const nb = norm(b);
  if (na === 0 || nb === 0) return 0;
  return dot(a, b) / (na * nb);
};

// Precompute TF-IDF vectors once per module load
const TFIDF_VECTORS = buildTfIdf(productsData);

// Popularity counts (number of purchases per product)
const computePopularity = (users) => {
  const pop = new Map();
  users.forEach((u) => {
    (u.purchased_products || []).forEach((p) => pop.set(p, (pop.get(p) || 0) + 1));
  });
  return pop;
};

const POPULARITY = computePopularity(usersData || []);

// --- New hybrid recommender ---
export const generateRecommendations = (user, currentProduct = null, topN = 5) => {
  if (!user) {
    // cold: return most popular items
    return Array.from(POPULARITY.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, topN)
      .map(([p]) => p);
  }

  const allProducts = Object.keys(productsData);
  const purchased = new Set(user.purchased_products || []);
  const scores = new Map();

  // Weight parameters (tweakable)
  const W_SIM = 1.0; // content similarity weight
  const W_COPUR = 1.5; // explicit co-purchase/suggestion weight
  const W_USER_SUG = 2.0; // user's suggested_products weight
  const W_POP = 0.3; // popularity weight

  // 1) Content similarity: for each candidate, sum similarity to user's purchased items
  allProducts.forEach((candidate) => {
    if (purchased.has(candidate)) return; // skip already purchased
    let simScore = 0;
    (user.purchased_products || []).forEach((p) => {
      const sim = cosine(TFIDF_VECTORS[candidate] || {}, TFIDF_VECTORS[p] || {});
      simScore += sim;
    });
    if (currentProduct && productsData[currentProduct]) {
      simScore += cosine(TFIDF_VECTORS[candidate] || {}, TFIDF_VECTORS[currentProduct] || {}) * 1.2;
    }
    if (simScore > 0) scores.set(candidate, (scores.get(candidate) || 0) + W_SIM * simScore);
  });

  // 2) Explicit suggestions / co-purchase from product metadata
  (user.purchased_products || []).forEach((p) => {
    const meta = productsData[p];
    if (!meta) return;
    (meta.suggestions || []).forEach((s) => {
      if (purchased.has(s)) return;
      scores.set(s, (scores.get(s) || 0) + W_COPUR);
    });
  });

  // If viewing a product, also add its explicit suggestions
  if (currentProduct && productsData[currentProduct]) {
    (productsData[currentProduct].suggestions || []).forEach((s) => {
      if (purchased.has(s)) return;
      scores.set(s, (scores.get(s) || 0) + W_COPUR * 1.2);
    });
  }

  // 3) User-provided suggested_products get higher priority
  (user.suggested_products || []).forEach((s) => {
    if (purchased.has(s)) return;
    if (!allProducts.includes(s)) return;
    scores.set(s, (scores.get(s) || 0) + W_USER_SUG);
  });

  // 4) Popularity boost
  POPULARITY.forEach((count, product) => {
    if (purchased.has(product)) return;
    const boost = (count || 0) * W_POP;
    if (boost > 0) scores.set(product, (scores.get(product) || 0) + boost);
  });

  // Final ranking: convert to array, add small tie-breakers from purchase_frequency_per_year
  const ranked = Array.from(scores.entries())
    .map(([product, score]) => ({
      product,
      score: score + (user.purchase_frequency_per_year || 0) * 0.05,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
    .map((x) => x.product);

  return ranked;
};

export const getCoPurchaseSuggestions = (purchasedProducts, topN = 3) => {
  // Preserve original behavior but use a map and popularity tie-breaker
  const suggestions = new Map();
  purchasedProducts.forEach((product) => {
    const meta = productsData[product];
    if (!meta) return;
    (meta.suggestions || []).forEach((s) => {
      if (purchasedProducts.includes(s)) return;
      suggestions.set(s, (suggestions.get(s) || 0) + 1);
    });
  });

  return Array.from(suggestions.entries())
    .sort((a, b) => {
      // primary: suggestion count, secondary: popularity
      if (b[1] !== a[1]) return b[1] - a[1];
      const pa = POPULARITY.get(a[0]) || 0;
      const pb = POPULARITY.get(b[0]) || 0;
      return pb - pa;
    })
    .slice(0, topN)
    .map(([product]) => product);
};
