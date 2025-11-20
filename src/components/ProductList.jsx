import React, { useState, useEffect } from 'react';
import { Server } from 'lucide-react';

const ProductCard = ({ product }) => (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition duration-300 p-6 flex flex-col items-start border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h2>
        <p className="text-sm text-gray-500 mb-4 flex-grow">{product.description}</p>
        <div className="mt-auto w-full flex justify-between items-center pt-3 border-t border-gray-100">
            <span className="text-2xl font-bold text-indigo-600">
                ₪{product.price.toFixed(2)}
            </span>
            <button className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-150 shadow-md">
                הוסף לעגלה
            </button>
        </div>
    </div>
);

function ProductList() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProducts = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch("http://localhost:8080/api/products");
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            const data = await res.json();
            console.log("Data from server:", data);

            // נוודא שה-state תמיד יהיה מערך
            if (Array.isArray(data)) {
                setProducts(data);
            } else if (Array.isArray(data.products)) {
                setProducts(data.products);
            } else {
                setProducts([]); // fallback אם הנתונים לא במבנה צפוי
            }
        } catch (err) {
            console.error("Error fetching products:", err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-right mb-8 border-b pb-4">
                <h2 className="text-3xl font-extrabold text-gray-900 flex items-center justify-end">
                    מוצרים זמינים
                    <Server className="w-6 h-6 text-gray-400 ml-2 rtl:mr-2" />
                </h2>
            </div>

            {error && (
                <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-lg">
                    שגיאה: {error}
                </div>
            )}

            {isLoading ? (
                <div className="text-center text-gray-500">טוען נתונים...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {products.length > 0 ? (
                        products.map(product => (
                            <ProductCard key={product._id || product.id} product={product} />
                        ))
                    ) : (
                        <div className="col-span-full p-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <h3 className="text-xl font-medium text-gray-700">אין מוצרים להצגה</h3>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default ProductList;
