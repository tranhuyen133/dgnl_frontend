import { createContext, useContext, useEffect, useState } from 'react';
import { getCategories } from '../api/products';

const CategoryContext = createContext({ categories: [], categoryMap: {} });

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then((res) => setCategories(res.data))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  return (
    <CategoryContext.Provider value={{ categories, categoryMap }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoryContext);
}
