import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "kalmartz",
  appId: "1:1051118340002:web:9726e17706895b87c9d4fb",
  storageBucket: "kalmartz.firebasestorage.app",
  apiKey: "AIzaSyAWm3JpZ6jJ0uADKF-b2xujh9Im-Ak9nl0",
  authDomain: "kalmartz.firebaseapp.com",
  messagingSenderId: "1051118340002",
  measurementId: "G-JN4WY34GP3",
  projectNumber: "1051118340002"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const apiUrl = 'https://kalmartz.com/wp-json/wc/v3';
const consumerKey = 'ck_a9f5c02984d94dfbe129dd44ad341d1d61dcaec5';
const consumerSecret = 'cs_31911e207f807f218dd4a409a07f44c781438251';

async function fetchFromWp(endpoint: string) {
  const url = `${apiUrl}${endpoint}${endpoint.includes('?') ? '&' : '?'}consumer_key=${consumerKey}&consumer_secret=${consumerSecret}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}: ${response.statusText}`);
  }
  return response.json();
}

async function fetchCategories(page: number = 1, perPage: number = 100) {
  return fetchFromWp(`/products/categories?page=${page}&per_page=${perPage}&hide_empty=true`);
}

async function fetchProductsByCategory(categoryId: number, limit: number = 10) {
  const products = await fetchFromWp(`/products?category=${categoryId}&per_page=${limit}&status=publish`);
  return products.map((p: any) => ({
    id: p.id,
    name: p.name,
    price: parseFloat(p.price || p.regular_price || '0'),
    image: p.images && p.images.length > 0 ? p.images[0].src : 'assets/placeholder.jpg',
    categoryId: categoryId
  }));
}

async function seedDatabase() {
  console.log('Starting seeding process...');
  
  let allCategories: any[] = [];
  let page = 1;
  while (true) {
    console.log(`Fetching categories page ${page}...`);
    const categories = await fetchCategories(page, 100);
    if (categories.length === 0) break;
    allCategories = allCategories.concat(categories);
    page++;
  }
  
  console.log(`Found ${allCategories.length} non-empty categories.`);
  
  for (const cat of allCategories) {
    console.log(`Processing category: ${cat.name} (ID: ${cat.id})`);
    
    // Fetch products for this category
    const products = await fetchProductsByCategory(cat.id, 10);
    
    const categoryData = {
      id: cat.id,
      name: cat.name,
      count: cat.count,
      image: cat.image,
      products: products
    };
    
    // Save to Firestore 'categories' collection
    await setDoc(doc(db, 'categories', cat.id.toString()), categoryData);
    
    // Save products to 'products' collection
    for (const prod of products) {
      await setDoc(doc(db, 'products', prod.id.toString()), prod);
    }
    
    console.log(`Saved category ${cat.name} and its ${products.length} products to Firestore.`);
  }
  
  console.log('Seeding process completed successfully!');
}

seedDatabase().catch(console.error);
