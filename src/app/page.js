'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [formData, setFormData] = useState({ recipeName: '', cookingTime: '', difficulty: 'Easy', ingredients: '', instructions: '', image: '' });
  const [statusMessage, setStatusMessage] = useState('');
  const [userRole, setUserRole] = useState('user');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchRecipes = async () => {
    try {
      const res = await fetch('/api/recipes');
      if (res.ok) {
        const data = await res.json();
        setRecipes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const max_width = 600;
          const scaleFactor = max_width / img.width;
          canvas.width = max_width;
          canvas.height = img.height * scaleFactor;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
          setFormData({ ...formData, image: compressedDataUrl });
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.recipeName || !formData.cookingTime || !formData.ingredients || !formData.instructions) {
      alert("Bhai saari fields bharna zaroori hai!");
      return;
    }

    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatusMessage('🎉 Recipe save ho gayi hai bhai! Live menu update ho gaya hai. 👑🔥');
        setFormData({ recipeName: '', cookingTime: '', difficulty: 'Easy', ingredients: '', instructions: '', image: '' });
        fetchRecipes();
        setTimeout(() => setStatusMessage(''), 5000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if(!confirm("Uda dein bhai?")) return;
    try {
      const res = await fetch('/api/recipes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (res.ok) {
        setStatusMessage('🔴 Recipe successfully deleted!');
        fetchRecipes();
        setSelectedRecipe(null);
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.recipeName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || recipe.difficulty === difficultyFilter;
    let matchesTime = true;
    if (timeFilter !== 'all') {
      matchesTime = recipe.cookingTime <= Number(timeFilter);
    }
    return matchesSearch && matchesDifficulty && matchesTime;
  });

  const isFiltering = searchQuery !== '' || timeFilter !== 'all' || difficultyFilter !== 'all';
  const displayedRecipes = isFiltering ? filteredRecipes : filteredRecipes.slice(0, 3);

  return (
    <div style={{ maxWidth: '950px', width: '95%', margin: '40px auto', padding: '30px', backgroundColor: '#18100f', color: '#f7f4f3', borderRadius: '24px', fontFamily: 'sans-serif', boxShadow: '0 20px 50px rgba(0,0,0,0.7)', border: '1px solid #2c1a17' }}>
      
      <h1 style={{ textAlign: 'center', color: '#f97316', fontSize: '38px', marginBottom: '5px', fontWeight: '800', letterSpacing: '0.5px', textShadow: '0 2px 10px rgba(249,115,22,0.2)' }}>✨ KITCHEN PORTAL</h1>
      <p style={{ textAlign: 'center', fontSize: '15px', color: '#a18276', marginTop: '0px', marginBottom: '35px' }}>Premium Live Recipe Cloud & Lounge</p>

      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginBottom: '35px' }}>
        <button onClick={() => setUserRole('user')} style={{ flex: 1, padding: '15px', fontSize: '16px', fontWeight: 'bold', borderRadius: '14px', cursor: 'pointer', border: 'none', backgroundColor: userRole === 'user' ? '#f97316' : '#2c1a17', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <span>🍽️</span> Diner Menu Mode
        </button>
        <button onClick={() => setUserRole('admin')} style={{ flex: 1, padding: '15px', fontSize: '16px', fontWeight: 'bold', borderRadius: '14px', cursor: 'pointer', border: 'none', backgroundColor: userRole === 'admin' ? '#e11d48' : '#2c1a17', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <span>👨‍🍳</span> Chef 
        </button>
      </div>

      {statusMessage && (
        <div style={{ padding: '18px', backgroundColor: '#2c1a17', border: '2px solid #f97316', borderRadius: '16px', textAlign: 'center', margin: '25px 0', fontSize: '16px', fontWeight: 'bold', color: '#f97316' }}>
          {statusMessage}
        </div>
      )}

      {userRole === 'admin' && (
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ color: '#e11d48', marginBottom: '15px', fontSize: '20px', fontWeight: '700' }}>📝 Add  Recipe</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px', backgroundColor: '#211412', padding: '25px', borderRadius: '18px', border: '1px solid #334155' }}>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div style={{ flex: 2, minWidth: '200px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>Recipe Name</label>
                <input type="text" value={formData.recipeName} onChange={(e) => setFormData({ ...formData, recipeName: e.target.value })} placeholder="e.g., Butter Chicken Premium" style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1, minWidth: '100px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>⏱️ Cook Time </label>
                <input type="number" value={formData.cookingTime} onChange={(e) => setFormData({ ...formData, cookingTime: e.target.value })} placeholder="e.g., 25" style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>📊 Level</label>
                <select value={formData.difficulty} onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box', height: '50px' }}>
                  <option value="Easy">Easy 🟢</option>
                  <option value="Medium">Medium 🟡</option>
                  <option value="Hard">Hard 🔴</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>📸 Upload recipe Photo</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px dashed #e11d48', backgroundColor: '#18100f', color: '#cbd5e1' }} />
              {formData.image && <img src={formData.image} alt="Preview" style={{ marginTop: '12px', width: '120px', height: '80px', borderRadius: '10px', objectFit: 'cover', border: '2px solid #e11d48' }} />}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>🛒 recipe Ingredients</label>
              <textarea value={formData.ingredients} onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })} placeholder="Fresh cream, organic spices, choice cuts..." rows="2" style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box', fontFamily: 'sans-serif' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#a18276' }}>👨‍🍳 Preparation Method</label>
              <textarea value={formData.instructions} onChange={(e) => setFormData({ ...formData, instructions: e.target.value })} placeholder="Simmer slowly on low heat..." rows="3" style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box', fontFamily: 'sans-serif' }} />
            </div>

            <button type="submit" style={{ width: '100%', padding: '15px', backgroundColor: '#e11d48', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>🚀 Deploy your recipe</button>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: '#211412', padding: '22px', borderRadius: '18px', border: '1px solid #3d2521', marginBottom: '35px' }}>
        <h4 style={{ margin: '0 0 14px 0', color: '#f7f4f3', fontWeight: '700', fontSize: '16px' }}>Filter</h4>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: 2, minWidth: '200px' }}>
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="🔍 Search menu Recipes..." style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: 1, minWidth: '140px' }}>
            <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box', height: '48px' }}>
              <option value="all">⏱️ Max  Time</option>
              <option value="5">⚡ 5 Mins</option>
              <option value="10">⏳ 10 Mins</option>
              <option value="15">⏳ 15 Mins</option>
              <option value="20">⏳ 20 Mins</option>
              <option value="30">⏳ 30 Mins</option>
              <option value="40">⏳ 40 Mins</option>
              <option value="60">🍲 1 Hour</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '140px' }}>
            <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid #3d2521', backgroundColor: '#18100f', color: 'white', boxSizing: 'border-box', height: '48px' }}>
              <option value="all">⭐ Levels</option>
              <option value="Easy">Easy 🟢</option>
              <option value="Medium">Medium 🟡</option>
              <option value="Hard">Hard 🔴</option>
            </select>
          </div>
        </div>
      </div>

      <h3 style={{ color: '#f7f4f3', fontSize: '24px', marginBottom: '20px', fontWeight: '700' }}>
        {isFiltering ? "🔍 Search Results" : "🌟 Top 3 Recipes"}
      </h3>
      
      {displayedRecipes.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#f7f4f3', backgroundColor: '#7f1d1d', padding: '35px', borderRadius: '18px', border: '1px dashed #ef4444', fontWeight: 'bold' }}>
          ❌ No matching gourmet items found.
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '22px', overflowX: 'auto', paddingBottom: '25px', scrollBehavior: 'smooth' }}>
          {displayedRecipes.map((recipe, index) => {
            const img = recipe.image || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60&sig=${index}`;
            return (
              <div key={recipe._id} onClick={() => setSelectedRecipe(selectedRecipe?._id === recipe._id ? null : recipe)} style={{ minWidth: '300px', width: '300px', height: '230px', borderRadius: '18px', backgroundImage: `linear-gradient(to top, rgba(11,5,4,0.95), rgba(11,5,4,0.1)), url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative', cursor: 'pointer', border: selectedRecipe?._id === recipe._id ? '3px solid #f97316' : '1px solid #3d2521', padding: '20px', boxSizing: 'border-box', flexShrink: 0 }}>
                
                <div style={{ position: 'absolute', top: '15px', left: '15px' }}>
                  <span style={{ fontSize: '11px', backgroundColor: '#ef4444', color: 'white', padding: '5px 12px', borderRadius: '8px', fontWeight: '900', letterSpacing: '1px', boxShadow: '0 2px 8px rgba(239,68,68,0.5)' }}>🔥 LATEST</span>
                </div>

                <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '6px' }}>
                  <span style={{ fontSize: '11px', backgroundColor: recipe.difficulty === 'Easy' ? '#15803d' : recipe.difficulty === 'Medium' ? '#a16207' : '#be123c', color: 'white', padding: '5px 10px', borderRadius: '12px', fontWeight: 'bold' }}>{recipe.difficulty}</span>
                  {userRole === 'admin' && <button onClick={(e) => handleDelete(recipe._id, e)} style={{ backgroundColor: '#e11d48', color: 'white', padding: '5px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>❌</button>}
                </div>
                
                <div style={{ marginTop: '115px' }}>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '20px', color: '#ffffff', fontWeight: '700' }}>{recipe.recipeName}</h4>
                  <span style={{ fontSize: '13px', color: '#cbd5e1' }}>⏱️ Prep: {recipe.cookingTime} mins</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedRecipe && (
        <div style={{ marginTop: '30px', padding: '30px', backgroundColor: '#211412', borderRadius: '20px', border: '2px solid #f97316' }}>
          <h2 style={{ margin: '0 0 20px 0', color: '#f97316', fontSize: '26px', fontWeight: '800', borderBottom: '1px solid #3d2521', paddingBottom: '10px' }}>🍽️ {selectedRecipe.recipeName}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ backgroundColor: '#18100f', padding: '18px', borderRadius: '12px', border: '1px solid #2c1a17' }}>
              <strong style={{ color: '#f97316', display: 'block', marginBottom: '8px', fontSize: '16px', fontWeight: '700' }}>🛒 Pantry Ingredients (Samaan):</strong>
              <p style={{ margin: '0', color: '#e5e1df', fontSize: '15px' }}>{selectedRecipe.ingredients}</p>
            </div>
            <div style={{ backgroundColor: '#18100f', padding: '18px', borderRadius: '12px', border: '1px solid #2c1a17' }}>
              <strong style={{ color: '#f97316', display: 'block', marginBottom: '8px', fontSize: '16px', fontWeight: '700' }}>👨‍🍳 Preparation Secret Steps:</strong>
              <p style={{ margin: '0', color: '#e5e1df', fontSize: '15px' }}>{selectedRecipe.instructions}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}