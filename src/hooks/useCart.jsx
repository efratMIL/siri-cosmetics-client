import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children, userId }) {
    const value = useProvideCart(userId);
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    return useContext(CartContext);
}

function useProvideCart(userId) {
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem("cart");
        return saved ? JSON.parse(saved) : { items: [] };
    });

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        if (!userId) return;
        const handleBeforeUnload = () => {
            if (!cart.items.length) return;
            const cartForDb = cart.items.map(item => ({ id: item.product._id, quantity: item.quantity }));
            navigator.sendBeacon("/api/cart/save", JSON.stringify({ userId, cartForDb }));
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [cart, userId]);

    const saveCartToServer = () => {
        if (!userId || !cart.items.length) return;
        const cartForDb = cart.items.map(item => ({ id: item.product._id, quantity: item.quantity }));
        const token = localStorage.getItem('token');
        fetch("/api/cart/save", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ userId, cartForDb }),
        }).catch(err => console.error("Failed to save cart:", err));
    };

    const addItem = (product) => {
        setCart(prev => {
            const existing = prev.items.find(i => i.product._id === product._id);
            if (existing) {
                return {
                    ...prev,
                    items: prev.items.map(i =>
                        i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
                    ),
                };
            }
            return { ...prev, items: [...prev.items, { product, quantity: 1 }] };
        });
    };

    const removeItem = (productId) => {
        setCart(prev => {
            const existing = prev.items.find(i => i.product._id === productId);
            if (!existing) return prev;
            if (existing.quantity > 1) {
                return {
                    ...prev,
                    items: prev.items.map(i =>
                        i.product._id === productId ? { ...i, quantity: i.quantity - 1 } : i
                    ),
                };
            }
            return { ...prev, items: prev.items.filter(i => i.product._id !== productId) };
        });
    };

    const clearCart = () => {
        setCart({ items: [] });
        localStorage.setItem("cart", JSON.stringify({ items: [] }));
    };

    return { cart, addItem, removeItem, clearCart, saveCartToServer };
}
