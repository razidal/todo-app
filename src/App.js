import { useState, useEffect } from 'react';
import axios from "axios";
import { Container, Typography, Grid, TextField, Modal, Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import LocalBarIcon from '@mui/icons-material/LocalBar';
import WineBarIcon from '@mui/icons-material/WineBar';
import EmojiFoodBeverageIcon from '@mui/icons-material/EmojiFoodBeverage';
import SportsBarIcon from '@mui/icons-material/SportsBar';

function TodoApp() {
  const [drink, setDrink] = useState([]);
  const [random, setRandom] = useState(null);
  const [search, setSearch] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const [selectedDrink, setSelectedDrink] = useState(null); 
  const [modalImage, setModalImage] = useState(null);
  const [filterType, setFilterType] = useState("category");
  const [filterValue, setFilterValue] = useState("");
  const [filteredDrinks, setFilteredDrinks] = useState([]);
  const [sortType, setSortType] = useState("name-asc");

  const getRandomDrink = async () => {
    try {
      const response = await axios.get(
        "https://www.thecocktaildb.com/api/json/v1/1/random.php"
      );
      setRandom(response.data);
    } catch (error) {
      console.error("Error fetching drink:", error);
    }
  };
  const getDrink = async () => {
    try {
      const response = await axios.get(
        `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${search}`
      );
      setDrink(response.data.drinks);
      if (
        response.data.drinks &&
        !searchHistory.some(entry => entry.term.toLowerCase() === search.toLowerCase())
      ) {
        setSearchHistory(prev => [
          { term: search, results: response.data.drinks },
          ...prev,
        ]);
      }
    } catch (error) {
      console.error("Error fetching drink:", error);
    }
  };
  const handleSearch = (e) => {
    setSearch(e.target.value);
  };
  useEffect(() => {
    getRandomDrink();
  }, []);

  useEffect(() => {
    if (!filterValue) {
      setFilteredDrinks(drink || []);
      return;
    }
    if (filterType === "category") {
      setFilteredDrinks(
        (drink || []).filter(d =>
          d.strCategory && d.strCategory.toLowerCase().includes(filterValue.toLowerCase())
        )
      );
    } else if (filterType === "ingredient") {
      setFilteredDrinks(
        (drink || []).filter(d => {
          for (let i = 1; i <= 15; i++) {
            const ing = d[`strIngredient${i}`];
            if (ing && ing.toLowerCase().includes(filterValue.toLowerCase())) return true;
          }
          return false;
        })
      );
    }
  }, [drink, filterType, filterValue]);

  const getGlassIcon = (glass) => {
    if (!glass) return <LocalBarIcon />;
    const g = glass.toLowerCase();
    if (g.includes('wine')) return <WineBarIcon />;
    if (g.includes('beer')) return <SportsBarIcon />;
    if (g.includes('coffee') || g.includes('mug')) return <EmojiFoodBeverageIcon />;
    return <LocalBarIcon />;
  };

  const getIngredients = (drinkObj) => {
    const ingredients = [];
    for (let i = 1; i <= 15; i++) {
      const ingredient = drinkObj[`strIngredient${i}`];
      const measure = drinkObj[`strMeasure${i}`];
      if (ingredient) {
        ingredients.push(
          measure ? `${measure.trim()} ${ingredient.trim()}` : ingredient.trim()
        );
      }
    }
    return ingredients;
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return "Unknown";
    const [datePart] = dateStr.split(" ");
    const [year, month, day] = datePart.split("-");
    return `${day}-${month}-${year}`;
  };

  const getSortedDrinks = () => {
    const list = filteredDrinks.length > 0 ? filteredDrinks : drink;
    if (sortType === "name-asc") {
      return [...list].sort((a, b) => a.strDrink.localeCompare(b.strDrink));
    }
    if (sortType === "date-desc") {
      return [...list].sort((a, b) => {
        const aDate = a.dateModified ? new Date(a.dateModified) : new Date(0);
        const bDate = b.dateModified ? new Date(b.dateModified) : new Date(0);
        return bDate - aDate;
      });
    }
    return list;
  };

  return (
    <div className=".main-container">
    <Container>
      <Grid
        container
        spacing={0}
        sx={{ marginTop: 4 }}
        justifyContent="center"
        alignItems="center"
        direction="row"
      >
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="Search for a drink..."
            variant="outlined"
            value={search}
            onChange={handleSearch}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1 } }}
          />
        </Grid>
        <Grid item>
          <button onClick={getDrink} style={{ height: "56px", marginLeft: 0 }}>
            <Typography>Search</Typography>
          </button>
        </Grid>
      </Grid>
      {searchHistory.length > 0 && (
        <Grid container spacing={0} justifyContent="center" alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle2" sx={{ fontWeight: "bold", display: "inline" }}>
              Previous searches:&nbsp;
            </Typography>
            {searchHistory.map((entry, idx) => (
              <span
                key={idx}
                style={{
                  marginRight: 8,
                  cursor: "pointer",
                  textDecoration: "underline",
                  color: "#1976d2"
                }}
                onClick={() => {
                  setSearch(entry.term);
                  axios.get(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${entry.term}`)
                    .then(response => setDrink(response.data.drinks))
                    .catch(error => console.error("Error fetching drink:", error));
                }}
              >
                {entry.term}
              </span>
            ))}
          </Grid>
        </Grid>
      )}
      <Grid container spacing={2} alignItems="center" sx={{ mt: 2, mb: 2 }}>
        <Grid item xs={12} sm={4} md={3}>
          <FormControl fullWidth>
            <InputLabel id="filter-type-label">Filter By</InputLabel>
            <Select
              labelId="filter-type-label"
              value={filterType}
              label="Filter By"
              onChange={e => {
                setFilterType(e.target.value);
                if (filterValue) {
                }
              }}
            >
              <MenuItem value="category">Category</MenuItem>
              <MenuItem value="ingredient">Ingredient</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={8} md={5}>
          <TextField
            fullWidth
            label={`Filter by ${filterType}`}
            value={filterValue}
            onChange={e => setFilterValue(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={2}>
          <FormControl fullWidth>
            <InputLabel id="sort-type-label">Sort By</InputLabel>
            <Select
              labelId="sort-type-label"
              value={sortType}
              label="Sort By"
              onChange={e => setSortType(e.target.value)}
            >
              <MenuItem value="name-asc">Name (A-Z)</MenuItem>
              <MenuItem value="date-desc">Date (Newest)</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
      <Typography
        variant="h4"
        sx={{
          fontWeight: "bold",
          color: "primary.main",
          letterSpacing: 1,
          mb: 2,
          mt: 2,
          textAlign: "center"
        }}
      >
        Drink Results
      </Typography>
      <Grid container spacing={2}>
        {getSortedDrinks().map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item.idDrink}>
            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 16,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
              onClick={() => setSelectedDrink(item)}
            >
              {getGlassIcon(item.strGlass)}
              <div>
                <h3 style={{ margin: 0 }}>{item.strDrink}</h3>
                <p style={{ margin: 0, fontSize: 14, color: "#666" }}>{item.strCategory}</p>
              </div>
            </div>
          </Grid>
        ))}
      </Grid>
      {selectedDrink && (
        <Grid container spacing={2} sx={{ marginTop: 4 }}>
          <Grid item xs={12} md={8} lg={6}>
            <div style={{ border: "2px solid #1976d2", borderRadius: 12, padding: 24 }}>
              <Typography variant="h5" sx={{ mb: 2 }}>{selectedDrink.strDrink}</Typography>
              <img
                src={selectedDrink.strDrinkThumb}
                alt={selectedDrink.strDrink}
                style={{ width: "100%", maxWidth: 300, borderRadius: 8, marginBottom: 16, cursor: "pointer" }}
                onClick={() => setModalImage(selectedDrink.strDrinkThumb)}
              />
              <Typography><b>Category:</b> {selectedDrink.strCategory}</Typography>
              <Typography><b>Glass:</b> {selectedDrink.strGlass}</Typography>
              <Typography><b>Instructions:</b> {selectedDrink.strInstructions}</Typography>
              <Typography><b>Ingredients:</b></Typography>
              <ul>
                {getIngredients(selectedDrink).map((ing, idx) => (
                  <li key={idx}>{ing}</li>
                ))}
              </ul>
              <Typography>
                <b>Date:</b> {formatDate(selectedDrink.dateModified)}
              </Typography>
            </div>
          </Grid>
        </Grid>
      )}
      <Modal open={!!modalImage} onClose={() => setModalImage(null)} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img
          src={modalImage}
          alt="Drink"
          style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, outline: 'none' }}
          onClick={() => setModalImage(null)}
        />
      </Modal>
      {random && (
        <Grid item xs={12}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: "bold",
              color: "secondary.main",
              letterSpacing: 1,
              mb: 2,
              mt: 4,
              textAlign: "center"
            }}
          >
            Random Drink
          </Typography>
          <div>
            <h2>{random.drinks[0].strDrink}</h2>
            <img src={random.drinks[0].strDrinkThumb} alt={random.drinks[0].strDrink} />
            <p>{random.drinks[0].strInstructions}</p>
          </div>
        </Grid>
      )}
    </Container>
    </div>
  );
}

export default TodoApp;
