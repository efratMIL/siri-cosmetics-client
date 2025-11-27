import { createContext, useContext, useEffect, useState } from "react";

// -----------------------------
// CONTEXT
// -----------------------------
const CartContext = createContext(null);

// -----------------------------
// PROVIDER
// Wrap your whole app with this
// -----------------------------
export function CartProvider({ children, userId }) {
    const value = useProvideCart(userId);
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// -----------------------------
// MAIN HOOK
// Use inside pages: const { cart, addItem, removeItem } = useCart();
// -----------------------------
export function useCart() {
    return useContext(CartContext);
}

// -----------------------------
// INTERNAL LOGIC
// -----------------------------
function useProvideCart(userId) {
    // Load cart from localStorage or empty
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem("cart");
        return saved ? JSON.parse(saved) : { items: [] };
    });

    // Save cart to localStorage on every change
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    // Save cart to server when user leaves the page
    useEffect(() => {
        if (!userId) return; // only save if logged in

        const handleBeforeUnload = () => {
            console.log("Saving cart to server before unload...");
            if (cart.items.length === 0) return; // don't save empty cart
            let cartForDb = cart.items.map(
                (item) => ({ id: item.product._id, quantity: item.quantity })
            )
            const data = JSON.stringify({ userId, cartForDb });
            navigator.sendBeacon("/api/cart/save", data);
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [cart, userId]);

    // Function to save cart to server (can be called manually)
    function saveCartToServer() {
        console.log("Saving cart to server...");
        if (!userId || cart.items.length === 0) return;
        
        let cartForDb = cart.items.map(
            (item) => ({ id: item.product._id, quantity: item.quantity })
        );
        
        fetch("/api/cart/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, cartForDb }),
        }).catch(err => console.error("Failed to save cart:", err));
    }

    // Cart manipulation functions
    function addItem(product) {
        // Check if item already in cart, if yes increase quantity
        // else add new item
        setCart(prev => {
            const existingItem = prev.items.find(i => i.product._id === product._id);
            if (existingItem) {
                return {
                    ...prev,
                    items: prev.items.map(i =>
                        i.product._id === product._id ? { product: i.product, quantity: i.quantity + 1 } : i
                    ),
                };
            } else {
                return {
                    ...prev,
                    items: [...prev.items, { product: product, quantity: 1 }],
                };
            }
        });
    }

    function removeItem(productId) {
        //Check if item in cart, if quantity >1 decrease quantity else remove item
        setCart(prev => {
            const existingItem = prev.items.find(i => i.product._id === productId);
            if (existingItem) {
                if (existingItem.quantity > 1) {
                    return {
                        ...prev,
                        items: prev.items.map(i =>
                            i.product._id === productId ? { product: i.product, quantity: i.quantity - 1 } : i
                        ),
                    };
                } else {
                    return {
                        ...prev,
                        items: prev.items.filter(i => i.product._id !== productId),
                    };
                }
            }
            return prev; // item not found, return unchanged cart
        });
    }

    return { cart, addItem, removeItem, saveCartToServer };
}
