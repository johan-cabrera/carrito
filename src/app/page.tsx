'use client';

import React, { useState } from 'react';
import { MOCK_PRODUCTS, CartItem, simulateApiCall, Product } from '@/utils/apiMock';

export default function Home() {
  const [useDelay, setUseDelay] = useState<boolean>(true);
  const [shouldFail, setShouldFail] = useState<boolean>(false);

  const [traditionalCart, setTraditionalCart] = useState<CartItem[]>([]);
  const [optimisticCart, setOptimisticCart] = useState<CartItem[]>([]);

  const [isTraditionalLoading, setIsTraditionalLoading] = useState<boolean>(false);
  const [traditionalError, setTraditionalError] = useState<string | null>(null);
  const [optimisticError, setOptimisticError] = useState<string | null>(null);

  const currentLatency = useDelay ? 1000 : 0;

  // =========================================================================
  // LOGICA TRADICIONAL (Añadir / Eliminar)
  // =========================================================================
  const handleAddTraditional = async (product: Product) => {
    setIsTraditionalLoading(true);
    setTraditionalError(null);

    try {
      await simulateApiCall(product.id, currentLatency, shouldFail);

      setTraditionalCart((prevCart) => {
        const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
        if (existingIndex > -1) {
          return prevCart.map((item, index) =>
            index === existingIndex
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prevCart, { product, quantity: 1 }];
      });
    } catch (err: any) {
      setTraditionalError(err.message || 'Error al actualizar el carrito tradicional');
    } finally {
      setIsTraditionalLoading(false);
    }
  };

  const handleRemoveTraditional = async (productId: string) => {
    setIsTraditionalLoading(true);
    setTraditionalError(null);

    try {
      await simulateApiCall(productId, currentLatency, shouldFail);

      setTraditionalCart((prevCart) => {
        const existingItem = prevCart.find((item) => item.product.id === productId);
        if (!existingItem) return prevCart;

        if (existingItem.quantity > 1) {
          return prevCart.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: item.quantity - 1 }
              : item
          );
        }
        return prevCart.filter((item) => item.product.id !== productId);
      });
    } catch (err: any) {
      setTraditionalError(err.message || 'Error al actualizar el carrito tradicional');
    } finally {
      setIsTraditionalLoading(false);
    }
  };

  // =========================================================================
  // LOGICA OPTIMISTA (Añadir / Eliminar con Rollback)
  // =========================================================================
  const handleAddOptimistic = async (product: Product) => {
    setOptimisticError(null);
    const previousCart = optimisticCart;

    // Inmutabilidad estricta para evitar la mutación de referencias
    setOptimisticCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        return prevCart.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    try {
      await simulateApiCall(product.id, currentLatency, shouldFail);
    } catch (err: any) {
      setOptimisticCart(previousCart);
      setOptimisticError('Error de conexión con el servidor, cambios revertidos. Código 500');
    }
  };

  const handleRemoveOptimistic = async (productId: string) => {
    setOptimisticError(null);
    const previousCart = optimisticCart;

    setOptimisticCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === productId);
      if (!existingItem) return prevCart;

      if (existingItem.quantity > 1) {
        return prevCart.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prevCart.filter((item) => item.product.id !== productId);
    });

    try {
      await simulateApiCall(productId, currentLatency, shouldFail);
    } catch (err: any) {
      setOptimisticCart(previousCart);
      setOptimisticError('Error de red. Cambio revertido automáticamente.');
    }
  };

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans p-8">
      <header className="max-w-6xl mx-auto mb-10 border-b border-gray-200 pb-6">
        <h1 className="text-2xl font-light tracking-tight text-gray-900">
          UI: Optimistic Updates
        </h1>
        <p className="text-gray-500 text-xs mt-1 uppercase tracking-wider">Caso de estudio: Flujo de Carrito</p>
      </header>

      {/* PANEL DE CONTROL */}
      <section className="max-w-6xl mx-auto border border-gray-200 p-4 mb-10 flex flex-wrap gap-8 items-center bg-gray-50 rounded-none">
        <div className="flex items-center gap-2">
          <input 
            id="delay-toggle"
            type="checkbox" 
            checked={useDelay}
            onChange={(e) => setUseDelay(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-black"
          />
          <label htmlFor="delay-toggle" className="text-xs font-medium uppercase tracking-wider text-gray-700 cursor-pointer">
            Simular Latencia (1000ms)
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input 
            id="error-toggle"
            type="checkbox" 
            checked={shouldFail}
            onChange={(e) => setShouldFail(e.target.checked)}
            className="w-4 h-4 cursor-pointer accent-black"
          />
          <label htmlFor="error-toggle" className="text-xs font-medium uppercase tracking-wider text-gray-700 cursor-pointer">
            Simular Fallo de Red
          </label>
        </div>
      </section>

      {/* VISTA DIVIDIDA */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* ENFOQUE TRADICIONAL */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="border-b border-gray-900 pb-2 mb-6">
              <h2 className="text-lg font-medium text-gray-900 tracking-tight">
                Enfoque Tradicional
              </h2>
            </div>

            {traditionalError && (
              <div className="border border-red-200 bg-red-50 text-red-700 text-xs p-3 mb-6 rounded-none">
                {traditionalError}
              </div>
            )}

            <div className="space-y-4 mb-8">
              {MOCK_PRODUCTS.map((product) => (
                <div key={product.id} className="flex gap-4 p-3 border border-gray-200 bg-white items-center justify-between rounded-none">
                  <div className="flex items-center gap-3">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-16 h-16 object-cover bg-gray-100 border border-gray-200" 
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">${product.price.toFixed(2)}</div>
                    </div>
                  </div>
                  <button
                    disabled={isTraditionalLoading}
                    onClick={() => handleAddTraditional(product)}
                    className="border border-gray-900 text-gray-900 text-xs px-4 py-2 hover:bg-gray-900 hover:text-white transition-colors duration-150 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-900 rounded-none uppercase tracking-wider font-medium cursor-pointer"
                  >
                    {isTraditionalLoading ? 'Cargando...' : 'Añadir'}
                  </button>
                </div>
              ))}
            </div>

            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-700 mb-3">Contenido del Carrito:</h3>
            <div className="border border-gray-200 p-4 bg-gray-50 min-h-[120px] rounded-none">
              {traditionalCart.length === 0 ? (
                <p className="text-xs text-gray-400 italic">El carrito está vacío</p>
              ) : (
                <ul className="space-y-3 text-xs">
                  {traditionalCart.map((item) => (
                    <li key={item.product.id} className="flex justify-between items-center border-b border-gray-200 pb-2 text-gray-800">
                      <div>
                        <span className="font-medium">{item.product.name}</span>
                        <span className="text-gray-500 ml-2">(x{item.quantity})</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono font-medium">${(item.product.price * item.quantity).toFixed(2)}</span>
                        <button
                          disabled={isTraditionalLoading}
                          onClick={() => handleRemoveTraditional(item.product.id)}
                          className="p-1 border border-gray-300 hover:border-red-600 hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors disabled:opacity-40"
                          title="Descontar 1 unidad"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* ENFOQUE OPTIMISTA */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="border-b border-gray-900 pb-2 mb-6">
              <h2 className="text-lg font-medium text-gray-900 tracking-tight">
                Enfoque Optimista
              </h2>
            </div>

            {optimisticError && (
              <div className="border border-red-200 bg-red-50 text-red-700 text-xs p-3 mb-6 rounded-none">
                {optimisticError}
              </div>
            )}

            <div className="space-y-4 mb-8">
              {MOCK_PRODUCTS.map((product) => (
                <div key={product.id} className="flex gap-4 p-3 border border-gray-200 bg-white items-center justify-between rounded-none">
                  <div className="flex items-center gap-3">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-16 h-16 object-cover bg-gray-100 border border-gray-200" 
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">${product.price.toFixed(2)}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddOptimistic(product)}
                    className="border border-gray-900 text-gray-900 text-xs px-4 py-2 hover:bg-gray-900 hover:text-white transition-colors duration-150 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-900 rounded-none uppercase tracking-wider font-medium cursor-pointer"
                  >
                    Añadir
                  </button>
                </div>
              ))}
            </div>

            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-700 mb-3">Contenido del Carrito:</h3>
            <div className="border border-gray-200 p-4 bg-gray-50 min-h-[120px] rounded-none">
              {optimisticCart.length === 0 ? (
                <p className="text-xs text-gray-400 italic">El carrito está vacío</p>
              ) : (
                <ul className="space-y-3 text-xs">
                  {optimisticCart.map((item) => (
                    <li key={item.product.id} className="flex justify-between items-center border-b border-gray-200 pb-2 text-gray-800">
                      <div>
                        <span className="font-medium">{item.product.name}</span>
                        <span className="text-gray-500 ml-2">(x{item.quantity})</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono font-medium">${(item.product.price * item.quantity).toFixed(2)}</span>
                        <button
                          onClick={() => handleRemoveOptimistic(item.product.id)}
                          className="p-1 border border-gray-300 hover:border-red-600 hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                          title="Descontar 1 unidad"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}