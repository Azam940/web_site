// ProductManager.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "https://api.escuelajs.co/api/v1/products";

export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // form state
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_BASE}?limit=12`);
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Mahsulotlarni olishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Platzi API file qabul qilmaydi → faqat URL
      const fixedImageUrl =
        previewUrl || "https://placeimg.com/640/480/any";

      const body = {
        title: title || "New product",
        price: Number(price) || 10,
        description: description || "Product created from frontend",
        categoryId: 1,
        images: [fixedImageUrl],
      };

      const res = await axios.post(API_BASE, body);
      let created = res.data;

      created.images = [fixedImageUrl]; // API kelganida image bo‘lmasa to‘ldirib beramiz

      setProducts((p) => [created, ...p]);

      // form reset
      setTitle("");
      setPrice("");
      setDescription("");
      setImageFile(null);
      setPreviewUrl(null);

    } catch (err) {
      console.error(err);
      setError("Mahsulot yuborishda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    setImageFile(file);

    if (file) {
      const localPreview = URL.createObjectURL(file);
      setPreviewUrl(localPreview); // faqat preview uchun
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Product manager — Axios + Platzi Fake API</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <div style={{ marginBottom: 8 }}>
          <label>Title</label><br />
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Price</label><br />
          <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Description</label><br />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>Image (visual)</label><br />
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </div>

        {previewUrl && (
          <div style={{ marginBottom: 10 }}>
            <img src={previewUrl} alt="preview" style={{ width: 100, height: 100, objectFit: "cover" }} />
          </div>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? "Yuborilmoqda..." : "Product yaratish"}
        </button>
      </form>

      {error && <div style={{ color: "red" }}>{error}</div>}

      <hr />

      <h3>Products</h3>
      {loading ? (
        <div>Yuklanmoqda...</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, 220px)", gap: 12 }}>
          {products.map((p) => (
            <div key={p.id ?? Math.random()} style={{ border: "1px solid #ddd", padding: 10 }}>
              <div style={{ height: 140, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                {p.images && p.images.length > 0 ? (
                  <img
                    src={p.images[0]}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/300x300?text=No+Image";
                    }}
                    alt={p.title}
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                  />
                ) : (
                  <div style={{ color: "#888" }}>Rasm yo'q</div>
                )}
              </div>

              <h4 style={{ margin: "8px 0 4px" }}>{p.title}</h4>
              <div style={{ fontSize: 14, color: "#555" }}>{p.description}</div>
              <div style={{ marginTop: 6, fontWeight: "bold" }}>
                {p.price ? `$${p.price}` : ""}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
