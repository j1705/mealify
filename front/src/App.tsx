import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./components/auth/AuthProvider";
import RequireAuth from "./components/auth/RequireAuth";
import AppLayout from "./components/layout/AppLayout";
import { ToastProvider } from "./components/ui/ToastProvider";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ItemsPage from "./pages/items/ItemsPage";
import ItemCreatePage from "./pages/items/ItemCreatePage";
import ItemEditPage from "./pages/items/ItemEditPage";
import MealsPage from "./pages/meals/MealsPage";
import MealCreatePage from "./pages/meals/MealCreatePage";
import MealEditPage from "./pages/meals/MealEditPage";
import MealDetailsPage from "./pages/meals/MealDetailsPage";
import RecipesPage from "./pages/recipes/RecipesPage";
import RecipeCreatePage from "./pages/recipes/RecipeCreatePage";
import RecipeEditPage from "./pages/recipes/RecipeEditPage";
import MealTypesPage from "./pages/mealTypes/MealTypesPage";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/items" element={<ItemsPage />} />
              <Route path="/items/new" element={<ItemCreatePage />} />
              <Route path="/items/:itemId/edit" element={<ItemEditPage />} />
              <Route path="/meals" element={<MealsPage />} />
              <Route path="/meals/new" element={<MealCreatePage />} />
              <Route path="/meals/:mealId" element={<MealDetailsPage />} />
              <Route path="/meals/:mealId/edit" element={<MealEditPage />} />
              <Route path="/recipes" element={<RecipesPage />} />
              <Route path="/recipes/new" element={<RecipeCreatePage />} />
              <Route path="/recipes/:recipeId/edit" element={<RecipeEditPage />} />
              <Route path="/meal-types" element={<MealTypesPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
