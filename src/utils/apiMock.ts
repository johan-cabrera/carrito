    export interface Product {
    id: string;
    name: string;
    price: number;
    image: string;
    }

    export interface CartItem {
    product: Product;
    quantity: number;
    }

    export const MOCK_PRODUCTS: Product[] = [
    { 
        id: '1', 
        name: 'Auriculares Bluetooth Pro', 
        price: 79.99,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80'
    },
    { 
        id: '2', 
        name: 'Ratón Ergonómico Inalámbrico', 
        price: 45.50,
        image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80'
    },
    { 
        id: '3', 
        name: 'Teclado Mecánico RGB', 
        price: 120.00,
        image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&q=80'
    },
    ];

    export const simulateApiCall = (productId: string, latency: number, shouldFail: boolean): Promise<{ success: boolean }> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
        if (shouldFail) {
            reject(new Error("Error de conexión con el servidor. Código 500."));
        } else {
            resolve({ success: true });
        }
        }, latency);
    });
    };
