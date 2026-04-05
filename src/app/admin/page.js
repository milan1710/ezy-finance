"use client";

import { useEffect, useState } from "react";
import {
  ADSTERRA_BANNER_PLACEMENTS,
  ADSTERRA_EXTRAS,
  getDefaultAdSettings,
} from "@/lib/ad-settings";
import { getAllRssSources } from "@/lib/rss-sources";
import "./admin.css";

const VALID_EMAIL = "kansaramilan1710@gmail.com";
const VALID_PASSWORD = "Milan@76137";

function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
        <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="#dc2626" strokeWidth="1.5" />
        <path d="M22 6L12 13L2 6" stroke="#dc2626" strokeWidth="1.5" />
      </svg>
      <p>{message}</p>
    </div>
  );
}

function PostList({ title, posts, onDelete, emptyMessage }) {
  return (
    <div className="card blog-list-card">
      <h2>{title}</h2>
      {posts.length === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <div className="blog-list">
          {posts.map((post) => (
            <div key={post._id} className="blog-item">
              <div className="blog-info">
                <div className="blog-title">{post.title}</div>
                <div className="blog-meta">
                  <span className="blog-category">{post.category?.name || "Uncategorized"}</span>
                  <span className="blog-date">
                    {new Date(post.updatedAt || post.publishedAt || post.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
              <button onClick={() => onDelete(post)} className="delete-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [newsPosts, setNewsPosts] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");

  const [selectedRssSource, setSelectedRssSource] = useState(getAllRssSources()[0]?.key || "");
  const [newsLoading, setNewsLoading] = useState(false);

  const [blogTitle, setBlogTitle] = useState("");
  const [selectedBlogCategoryId, setSelectedBlogCategoryId] = useState("");
  const [blogImageUrl, setBlogImageUrl] = useState("");
  const [blogImageFile, setBlogImageFile] = useState(null);
  const [blogLoading, setBlogLoading] = useState(false);
  const [blogFormError, setBlogFormError] = useState("");

  const [adSettings, setAdSettings] = useState(getDefaultAdSettings());
  const [adsLoading, setAdsLoading] = useState(false);
  const [adsSaving, setAdsSaving] = useState(false);
  const [adsStatus, setAdsStatus] = useState("");
  const [pushStats, setPushStats] = useState({
    activeSubscribers: 0,
    pushConfigured: false,
  });

  useEffect(() => {
    const isAuth = sessionStorage.getItem("adminAuthenticated");
    if (isAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    fetchNewsPosts();
    fetchBlogPosts();
    fetchCategories();
    fetchAdSettings();
    fetchPushStats();
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();

    if (loginEmail === VALID_EMAIL && loginPassword === VALID_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError("");
      sessionStorage.setItem("adminAuthenticated", "true");
      return;
    }

    setLoginError("Invalid email or password");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("adminAuthenticated");
  };

  const fetchNewsPosts = async () => {
    try {
      const res = await fetch("/api/admin/posts?contentType=news");
      const data = await res.json();
      if (data.success) {
        setNewsPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error fetching news posts:", error);
    }
  };

  const fetchBlogPosts = async () => {
    try {
      const res = await fetch("/api/admin/posts?contentType=blog");
      const data = await res.json();
      if (data.success) {
        setBlogPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error fetching blog posts:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/category/all");
      const data = await res.json();
      if (data.success) {
        const fetchedCategories = data.categories || [];
        setCategories(fetchedCategories);
        setSelectedBlogCategoryId((prev) => prev || fetchedCategories[0]?._id || "");
      }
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
        alert("Category added successfully");
        setNewCategory("");
        fetchCategories();
      } else {
        alert(data.error || "Failed to add category");
      }
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Error adding category");
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/category/${category._id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!data.success) {
        alert(data.error || "Failed to delete category");
        return;
      }

      setCategories((prev) => prev.filter((item) => item._id !== category._id));
      setSelectedBlogCategoryId((prev) => (prev === category._id ? "" : prev));
      alert("Category deleted successfully");
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Error deleting category");
    }
  };

  const generateNews = async () => {
    setNewsLoading(true);

    try {
      const res = await fetch("/api/auto-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceKey: selectedRssSource }),
      });

      const data = await res.json();

      if (data.success) {
        alert(`News generated successfully from ${data?.source?.label || "selected RSS"}`);
        fetchNewsPosts();
      } else {
        alert(data.error || data.message || "Failed to generate news");
      }
    } catch (error) {
      console.error("Error generating news:", error);
      alert("Error generating news");
    } finally {
      setNewsLoading(false);
    }
  };

  const generateBlogPost = async () => {
    const trimmedTitle = blogTitle.trim();

    if (!trimmedTitle) {
      setBlogFormError("Blog title is required.");
      return;
    }

    if (!selectedBlogCategoryId) {
      setBlogFormError("Blog category select karna zaroori hai.");
      return;
    }

    if (blogImageUrl.trim() && blogImageFile) {
      setBlogFormError("Image URL ya upload me se sirf ek use karo.");
      return;
    }

    setBlogLoading(true);
    setBlogFormError("");

    try {
      const formData = new FormData();
      formData.set("topic", trimmedTitle);
      formData.set("categoryId", selectedBlogCategoryId);

      if (blogImageUrl.trim()) {
        formData.set("imageUrl", blogImageUrl.trim());
      }

      if (blogImageFile) {
        formData.set("image", blogImageFile);
      }

      const res = await fetch("/api/blog/generate", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        alert("Blog generated and posted successfully");
        setBlogTitle("");
        setSelectedBlogCategoryId("");
        setBlogImageUrl("");
        setBlogImageFile(null);
        fetchBlogPosts();
      } else {
        setBlogFormError(data.error || "Failed to generate blog");
      }
    } catch (error) {
      console.error("Error generating blog:", error);
      setBlogFormError("Error generating blog");
    } finally {
      setBlogLoading(false);
    }
  };

  const deletePost = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/posts/${post._id}`, { method: "DELETE" });
      const data = await res.json();

      if (!data.success) {
        alert(data.error || "Failed to delete post");
        return;
      }

      if (post.contentType === "blog") {
        setBlogPosts((prev) => prev.filter((item) => item._id !== post._id));
      } else {
        setNewsPosts((prev) => prev.filter((item) => item._id !== post._id));
      }

      alert("Deleted successfully");
    } catch (error) {
      console.error("Error deleting post:", error);
      alert("Error deleting post");
    }
  };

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
                placeholder="admin@ezyfinance.info"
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

            {loginError ? <div className="login-error">{loginError}</div> : null}

            <button type="submit" className="login-btn">
              Login
            </button>
          </form>

          <div className="login-footer">
            <p>Contact admin if you do not have access</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="header-content">
          <h1>Ezy Finance Admin Dashboard</h1>
          <button onClick={handleLogout} className="logout-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M9 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-content">
        <div className="admin-grid admin-grid-two">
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

            <p className="admin-helper-text">
              Existing finance news flow same rahega. Selected RSS se latest finance article generate hoke post ho jayega.
            </p>

            <button onClick={generateNews} disabled={newsLoading} className="generate-btn">
              {newsLoading ? (
                <>
                  <span className="spinner"></span>
                  Generating...
                </>
              ) : (
                "Generate News"
              )}
            </button>
          </div>

          <div className="card generate-card">
            <h2>Generate Blog</h2>
            <div className="form-group">
              <label htmlFor="blog-title">Blog Title</label>
              <input
                id="blog-title"
                type="text"
                placeholder="Enter blog title and generate full blog"
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-category">Blog Category</label>
              <select
                id="blog-category"
                value={selectedBlogCategoryId}
                onChange={(e) => setSelectedBlogCategoryId(e.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="blog-image-url">Image URL</label>
              <input
                id="blog-image-url"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={blogImageUrl}
                onChange={(e) => setBlogImageUrl(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-image-upload">Upload Image</label>
              <input
                id="blog-image-upload"
                type="file"
                accept="image/*"
                onChange={(e) => setBlogImageFile(e.target.files?.[0] || null)}
              />
            </div>

            <div className="generator-rules">
              <span>Admin se bani hui category select karke hi blog generate hoga.</span>
              <span>Use image URL or upload image.</span>
              <span>If both are empty, default blog thumbnail automatically use hoga.</span>
            </div>

            {blogFormError ? <div className="login-error">{blogFormError}</div> : null}

            <button onClick={generateBlogPost} disabled={blogLoading} className="generate-btn">
              {blogLoading ? (
                <>
                  <span className="spinner"></span>
                  Generating...
                </>
              ) : (
                "Generate Blog"
              )}
            </button>
          </div>
        </div>

        <div className="admin-grid admin-grid-two">
          <PostList
            title={`All Generated News (${newsPosts.length})`}
            posts={newsPosts}
            onDelete={deletePost}
            emptyMessage="No news generated yet. Click above to generate news."
          />
          <PostList
            title={`All Blogs (${blogPosts.length})`}
            posts={blogPosts}
            onDelete={deletePost}
            emptyMessage="No blogs yet. Generate your first blog above."
          />
        </div>

        <div className="card category-card">
          <h2>Add New Category</h2>
          <div className="form-group">
            <label>Category Name</label>
            <input
              type="text"
              placeholder="e.g., SEO, Social Media, Content Marketing"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCategory()}
            />
          </div>
          <button onClick={addCategory} className="add-category-btn">
            Add Category
          </button>
          <div className="existing-categories">
            <h3>Existing Categories ({categories.length})</h3>
            <div className="category-tags">
              {categories.map((cat) => (
                <div key={cat._id} className="category-tag">
                  <span>{cat.name}</span>
                  <button
                    type="button"
                    className="category-delete-btn"
                    onClick={() => deleteCategory(cat)}
                  >
                    Delete
                  </button>
                </div>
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
                  <span className="ads-meta">{item.defaultEnabled ? "Recommended on" : "Recommended off"}</span>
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
            <p>Active strategy: desktop leaderboard + inline rectangles + single sticky mobile banner. Social Bar aur Smartlink intentionally optional rakhe gaye hain.</p>
            {adsLoading ? <span className="ads-status">Loading ad settings...</span> : null}
            {adsStatus ? <span className="ads-status">{adsStatus}</span> : null}
          </div>
        </div>

        <div className="card push-stats-card">
          <div className="push-stats-header">
            <div>
              <h2>Push Notification Stats</h2>
              <p className="ads-card-note">Browser permission allow karne wale active subscribers ka live count.</p>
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
      </div>
    </div>
  );
}
