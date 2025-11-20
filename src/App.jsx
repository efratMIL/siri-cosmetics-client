import React from "react";
import ProductList from './components/ProductList'

const Header = () => (
    <header className="bg-gray-800 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <h1 className="text-2xl font-bold text-indigo-400">שם הפרויקט</h1>
            </div>
        </div>
    </header>
);

const Footer = () => (
    <footer className="bg-gray-800 mt-10 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 פרויקט ספרינט ראשון. כל הזכויות שמורות.</p>
        </div>
    </footer>
);

export default function App() {
    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <style>{`
                .font-sans {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
                }
            `}</style>

            <Header />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ProductList />
            </main>
            <Footer />
        </div>
    );
}
