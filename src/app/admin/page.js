"use client";

import { useEffect, useState } from "react";
import {
  ADSTERRA_BANNER_PLACEMENTS,
  ADSTERRA_EXTRAS,
  getDefaultAdSettings,
} from "@/lib/ad-settings";
import { getAllRssSources } from "@/lib/rss-sources";
import "./admin.css";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [topic, setTopic] = useState("");
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [selectedRssSource, setSelectedRssSource] = useState(getAllRssSources()[0]?.key || "");
  const [adSettings, setAdSettings] = useState(getDefaultAdSettings());
  const [adsLoading, setAdsLoading] = useState(false);
  const [adsSaving, setAdsSaving] = useState(false);
  const [adsStatus, setAdsStatus] = useState("");
  const [pushStats, setPushStats] = useState({
    activeSubscribers: 0,
    pushConfigured: false,
  });

  // Login credentials
  const VALID_EMAIL = "kansaramilan1710@gmail.com";
  const VALID_PASSWORD = "Milan@76137";

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail === VALID_EMAIL && loginPassword === VALID_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError("");
      // Store login state in session storage
      sessionStorage.setItem("adminAuthenticated", "true");
    } else {
      setLoginError("Invalid email or password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("adminAuthenticated");
  };

  // Check for existing session on mount
  useEffect(() => {
    const isAuth = sessionStorage.getItem("adminAuthenticated");
    if (isAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch blogs and categories when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchBlogs();
      fetchCategories();
      fetchAdSettings();
      fetchPushStats();
    }
  }, [isAuthenticated]);

  // Fetch blogs
  const fetchBlogs = async () => {
    try {
      const res = await fetch("/api/blog/all");
      const data = await res.json();
      if (data.success) setBlogs(data.blogs || []);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/category/all");
      const data = await res.json();
      if (data.success) setCategories(data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchAdSettings = async () => {
    setAdsLoading(true);
    setAdsStatus("");

    try {
      const res = await fetch("/api/admin/ads");
      const data = await res.json();

      if (data.success) {
        setAdSettings(data.settings || getDefaultAdSettings());
      } else {
        setAdsStatus(data.error || "Failed to load ad settings");
      }
    } catch (error) {
      console.error("Error fetching ad settings:", error);
      setAdsStatus("Error loading ad settings");
    } finally {
      setAdsLoading(false);
    }
  };

  const fetchPushStats = async () => {
    try {
      const res = await fetch("/api/admin/push-stats");
      const data = await res.json();

      if (data.success) {
        setPushStats({
          activeSubscribers: data.activeSubscribers || 0,
          pushConfigured: Boolean(data.pushConfigured),
        });
      }
    } catch (error) {
      console.error("Error fetching push stats:", error);
    }
  };

  const updatePlacementToggle = (placementId, enabled) => {
    setAdSettings((prev) => ({
      ...prev,
      placements: {
        ...prev.placements,
        [placementId]: {
          enabled,
        },
      },
    }));
  };

  const updateExtraToggle = (key, enabled) => {
    setAdSettings((prev) => ({
      ...prev,
      [key]: enabled,
    }));
  };

  const saveAdSettings = async () => {
    setAdsSaving(true);
    setAdsStatus("");

    try {
      const res = await fetch("/api/admin/ads", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adSettings),
      });

      const data = await res.json();

      if (data.success) {
        setAdSettings(data.settings || adSettings);
        setAdsStatus("Ad settings saved successfully");
      } else {
        setAdsStatus(data.error || "Failed to save ad settings");
      }
    } catch (error) {
      console.error("Error saving ad settings:", error);
      setAdsStatus("Error saving ad settings");
    } finally {
      setAdsSaving(false);
    }
  };

  // Add new category
  const addCategory = async () => {
    if (!newCategory.trim()) {
      alert("Please enter category name");
      return;
    }

    try {
      const res = await fetch("/api/category/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategory.trim() }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Category Added Successfully ✅");
        setNewCategory("");
        fetchCategories();
      } else {
        alert(data.error || "Failed to add category");
      }
    } catch (error) {
      alert("Error adding category");
    }
  };

  // Generate blog
  const generateBlog = async () => {
    if (!topic.trim()) {
      alert("Please enter blog topic");
      return;
    }
    if (!categoryId) {
      alert("Please select a category");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/blog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), categoryId }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Blog Generated Successfully ✅");
        setTopic("");
        setCategoryId("");
        fetchBlogs();
      } else {
        alert(data.error || "Failed to generate blog");
      }
    } catch (error) {
      alert("Error generating blog");
    } finally {
      setLoading(false);
    }
  };

  // Delete blog
  const deleteBlog = async (blogId, blogSlug, title) => {
    if (!confirm(`Delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/posts/${blogId}`, {
        method: "DELETE",
      });

      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await res.json()
        : { success: false, error: `Unexpected response (${res.status})` };

      if (data.success) {
        alert("Deleted Successfully 🗑️");

        setBlogs((prev) =>
          prev.filter((b) => b.slug !== blogSlug)
        );

      } else {
        alert(data.error);
      }

    } catch (error) {
      console.error(error);
      alert("Error deleting blog");
    }
  };

  // If not authenticated, show login form
  if (!isAuthenticated) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="login-header">
            <h1>Admin Login</h1>
            <p>Enter your credentials to access the admin panel</p>
          </div>
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="admin@ezydigital.in"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>
            {loginError && <div className="login-error">{loginError}</div>}
            <button type="submit" className="login-btn">
              Login
            </button>
          </form>
          <div className="login-footer">
            <p>Contact admin if you don't have access</p>
          </div>
        </div>
      </div>
    );
  }

  // Admin panel content
  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <button onClick={handleLogout} className="logout-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-content">

        {/* Generate News Section */}
        <div className="card generate-card">
          <h2>Generate News</h2>
          <div className="form-group">
            <label htmlFor="rss-source">RSS Source</label>
            <select
              id="rss-source"
              value={selectedRssSource}
              onChange={(e) => setSelectedRssSource(e.target.value)}
            >
              {getAllRssSources().map((source) => (
                <option key={source.key} value={source.key}>
                  {source.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={async () => {
              setLoading(true);
              try {
                const res = await fetch("/api/auto-news", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ sourceKey: selectedRssSource }),
                });
                const data = await res.json();
                if (data.success) {
                  alert(`News generated successfully from ${data?.source?.label || "selected RSS"} ✅`);
                  fetchBlogs();
                } else {
                  alert(data.error || data.message || "Failed to generate news");
                }
              } catch (error) {
                alert("Error generating news");
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            className="generate-btn"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Generating...
              </>
            ) : (
              "Generate News"
            )}
          </button>
        </div>

        {/* All Generated News Section */}
        <div className="card blog-list-card">
          <h2>All Generated News</h2>
          {blogs.length === 0 ? (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="#dc2626" strokeWidth="1.5"/>
                <path d="M22 6L12 13L2 6" stroke="#dc2626" strokeWidth="1.5"/>
              </svg>
              <p>No news generated yet. Click above to generate news!</p>
            </div>
          ) : (
            <div className="blog-list">
              {blogs.map((blog) => (
                <div key={blog._id} className="blog-item">
                  <div className="blog-info">
                    <div className="blog-title">{blog.title}</div>
                    <div className="blog-meta">
                      <span className="blog-category">{blog.category?.name || "Uncategorized"}</span>
                      <span className="blog-date">{new Date(blog.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                  </div>
                  <button onClick={() => deleteBlog(blog._id, blog.slug, blog.title)} className="delete-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Category Section */}
        <div className="card category-card">
          <h2>Add New Category</h2>
          <div className="form-group">
            <label>Category Name</label>
            <input
              type="text"
              placeholder="e.g., SEO, Social Media, Content Marketing"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addCategory()}
            />
          </div>
          <button onClick={addCategory} className="add-category-btn">
            Add Category
          </button>
          <div className="existing-categories">
            <h3>Existing Categories ({categories.length})</h3>
            <div className="category-tags">
              {categories.map((cat) => (
                <span key={cat._id} className="category-tag">
                  {cat.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card ads-card">
          <div className="ads-card-header">
            <div>
              <h2>Ads Control</h2>
              <p className="ads-card-note">
                UX-safe defaults already selected hain. Yahan se full ads system ya specific property ko kabhi bhi on/off kar sakte hain.
              </p>
            </div>
            <button onClick={saveAdSettings} className="add-category-btn ads-save-btn" disabled={adsLoading || adsSaving}>
              {adsSaving ? "Saving..." : "Save Ads Settings"}
            </button>
          </div>

          <div className="ads-master-toggle">
            <div>
              <h3>Master Ads Switch</h3>
              <p>Isse pura Adsterra setup ek click me enable ya disable hoga.</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={Boolean(adSettings.globalAdsEnabled)}
                onChange={(e) => updateExtraToggle("globalAdsEnabled", e.target.checked)}
              />
              <span className="slider"></span>
            </label>
          </div>

          <div className="ads-grid">
            {ADSTERRA_BANNER_PLACEMENTS.map((placement) => (
              <div key={placement.id} className="ads-item">
                <div className="ads-item-copy">
                  <h3>{placement.label}</h3>
                  <p>{placement.description}</p>
                  <span className="ads-meta">
                    {placement.width}x{placement.height} • {placement.defaultEnabled ? "Recommended on" : "Recommended off"}
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={Boolean(adSettings.placements?.[placement.id]?.enabled)}
                    onChange={(e) => updatePlacementToggle(placement.id, e.target.checked)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            ))}

            {ADSTERRA_EXTRAS.map((item) => (
              <div key={item.id} className="ads-item ads-item-extra">
                <div className="ads-item-copy">
                  <h3>{item.label}</h3>
                  <p>{item.description}</p>
                  <span className="ads-meta">
                    {item.defaultEnabled ? "Recommended on" : "Recommended off"}
                  </span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={Boolean(adSettings[item.id])}
                    onChange={(e) => updateExtraToggle(item.id, e.target.checked)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            ))}
          </div>

          <div className="ads-footnote">
            <p>
              Active strategy: desktop leaderboard + inline rectangles + single sticky mobile banner. Social Bar aur Smartlink intentionally optional rakhe gaye hain.
            </p>
            {adsLoading ? <span className="ads-status">Loading ad settings...</span> : null}
            {adsStatus ? <span className="ads-status">{adsStatus}</span> : null}
          </div>
        </div>

        <div className="card push-stats-card">
          <div className="push-stats-header">
            <div>
              <h2>Push Notification Stats</h2>
              <p className="ads-card-note">
                Browser permission allow karne wale active subscribers ka live count.
              </p>
            </div>
            <button onClick={fetchPushStats} className="logout-btn push-refresh-btn">
              Refresh
            </button>
          </div>

          <div className="push-stats-grid">
            <div className="push-stat-tile">
              <span className="push-stat-label">Active Subscribers</span>
              <strong className="push-stat-value">{pushStats.activeSubscribers}</strong>
            </div>
            <div className="push-stat-tile">
              <span className="push-stat-label">Push Config</span>
              <strong className="push-stat-value">
                {pushStats.pushConfigured ? "Enabled" : "Missing VAPID"}
              </strong>
            </div>
          </div>
        </div>

        {/* Blog List Section */}
        <div className="card blog-list-card">
          <h2>All Blogs ({blogs.length})</h2>
          {blogs.length === 0 ? (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="#dc2626" strokeWidth="1.5"/>
                <path d="M22 6L12 13L2 6" stroke="#dc2626" strokeWidth="1.5"/>
              </svg>
              <p>No blogs yet. Generate your first blog above!</p>
            </div>
          ) : (
            <div className="blog-list">
              {blogs.map((blog) => (
                <div key={blog._id} className="blog-item">
                  <div className="blog-info">
                    <div className="blog-title">{blog.title}</div>
                    <div className="blog-meta">
                      <span className="blog-category">{blog.category?.name || "Uncategorized"}</span>
                      <span className="blog-date">{new Date(blog.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Delete "${blog.title}"?`)) return;
                      try {
                        const res = await fetch(`/api/admin/posts/${blog._id}`, { method: "DELETE" });
                        const data = await res.json();
                        if (data.success) {
                          setBlogs((prev) => prev.filter((b) => b._id !== blog._id));
                          alert("Deleted successfully 🗑️");
                        } else {
                          alert(data.error || "Failed to delete post");
                        }
                      } catch (error) {
                        alert("Error deleting post");
                      }
                    }}
                    className="delete-btn"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
