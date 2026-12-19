const API = "https://www.themealdb.com/api/json/v1/1";
let defaultFavs = [
  {idMeal:"52772", strMeal:"Teriyaki Chicken Casserole", strMealThumb:"https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg"},
  {idMeal:"52874", strMeal:"Beef and Mustard Pie", strMealThumb:"https://www.themealdb.com/images/media/meals/sytuqu1511553755.jpg"},
  {idMeal:"52977", strMeal:"Corba", strMealThumb:"https://www.themealdb.com/images/media/meals/58oia61564916529.jpg"},
  {idMeal:"53013", strMeal:"Big Mac", strMealThumb:"https://www.themealdb.com/images/media/meals/urzj1d1587670726.jpg"},
  {idMeal:"52978", strMeal:"Kumpir", strMealThumb:"https://www.themealdb.com/images/media/meals/mlchx21564916997.jpg"},
  {idMeal:"52844", strMeal:"Lasagne", strMealThumb:"https://www.themealdb.com/images/media/meals/wtsvxx1511296896.jpg"},
  {idMeal:"52928", strMeal:"Moussaka", strMealThumb:"https://www.themealdb.com/images/media/meals/ctg8jd1585563097.jpg"},
  {idMeal:"52929", strMeal:"Timbits", strMealThumb:"https://www.themealdb.com/images/media/meals/txsupu1511815755.jpg"}
];
let saved = localStorage.getItem("favourites");
let favourites;
// FIX: if saved is NOT exactly these 8, replace it - no more keeping old broken ones
if(!saved || JSON.parse(saved).length !== 8){ favourites = defaultFavs; localStorage.setItem("favourites", JSON.stringify(favourites)); }
else { favourites = JSON.parse(saved); }
function isFav(id){ return favourites.some(f => f.idMeal === id); }
function toggleFav(meal){
  if(isFav(meal.idMeal)){ favourites = favourites.filter(f => f.idMeal !== meal.idMeal); }
  else { favourites.push(meal); }
  localStorage.setItem("favourites", JSON.stringify(favourites));
  document.querySelectorAll('[data-fav="'+meal.idMeal+'"]').forEach(b => { b.classList.toggle("active", isFav(meal.idMeal)); b.textContent = isFav(meal.idMeal) ? "❤️" : "🤍"; });
  if(document.getElementById("favList")) renderFavourites();
}
function mealCard(m){
  const f = isFav(m.idMeal);
  return '<div class="card"><button class="fav-btn '+(f?"active":"")+'" data-fav="'+m.idMeal+'" onclick="event.stopPropagation();toggleFav({idMeal:\''+m.idMeal+'\',strMeal:\''+m.strMeal.replace(/\'/g,"")+'\',strMealThumb:\''+m.strMealThumb+'\'})">'+(f?"❤️":"🤍")+'</button><img src="'+m.strMealThumb+'"><h3>'+m.strMeal+'</h3></div>';
}
async function loadCategories(){
  const box = document.getElementById("categories");
  if(!box) return;
  try{
    const r = await fetch(API + "/categories.php");
    const d = await r.json();
    box.innerHTML = d.categories.map(c => '<div class="card" onclick="loadMeals(\''+c.strCategory+'\')"><img src="'+c.strCategoryThumb+'"><h3>'+c.strCategory+'</h3><p>'+c.strCategoryDescription.slice(0,60)+'...</p></div>').join("");
  }catch(e){ box.innerHTML = "<p>Failed to load. Check internet.</p>"; }
}
async function loadMeals(cat){
  document.getElementById("categories").style.display = "none";
  const w = document.getElementById("mealsWrap");
  w.style.display = "block";
  document.getElementById("mealsTitle").textContent = cat;
  const box = document.getElementById("mealsList");
  box.innerHTML = "<p>Loading meals...</p>";
  try{
    const r = await fetch(API + "/filter.php?c=" + cat);
    const d = await r.json();
    box.innerHTML = d.meals.map(mealCard).join("");
  }catch(e){ box.innerHTML = "<p>Failed to load meals.</p>"; }
}
function showCategories(){
  document.getElementById("categories").style.display = "grid";
  document.getElementById("mealsWrap").style.display = "none";
}
function renderFavourites(){
  const box = document.getElementById("favList");
  if(!box) return;
  if(!favourites.length){ box.innerHTML = '<div class="empty"><p style="font-size:40px">🤍</p><p>No favourites yet.</p></div>'; return; }
  box.innerHTML = favourites.map(mealCard).join("");
}
async function loadRandom(){
  const box = document.getElementById("randomMeal");
  if(!box) return;
  box.innerHTML = "<p style='text-align:center'>Loading...</p>";
  try{
    const r = await fetch(API + "/random.php");
    const d = await r.json();
    const m = d.meals[0];
    const f = isFav(m.idMeal);
    box.innerHTML = '<div class="random-card"><button class="fav-btn '+(f?"active":"")+'" data-fav="'+m.idMeal+'" onclick="toggleFav({idMeal:\''+m.idMeal+'\',strMeal:\''+m.strMeal.replace(/\'/g,"")+'\',strMealThumb:\''+m.strMealThumb+'\'})">'+(f?"❤️":"🤍")+'</button><img src="'+m.strMealThumb+'"><h3>'+m.strMeal+'</h3><p><b>'+m.strCategory+'</b> - '+m.strArea+'</p><p style="margin-top:8px">'+m.strInstructions.slice(0,220)+'...</p></div>';
  }catch(e){ box.innerHTML = "<p>Failed to load. Try again.</p>"; }
}