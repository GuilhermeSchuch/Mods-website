import React, { useMemo, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Select,
  MenuItem,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Link,
  createTheme,
  ThemeProvider,
  Skeleton,
  useTheme,
  useMediaQuery,
  Card,
  CardContent
} from "@mui/material";

import { mods } from "./data";
import type { Mod } from "./data";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0f1115",
      paper: "#1a1d24",
    },
  },
  shape: {
    borderRadius: 10,
  },
});

const LazyImage = ({ src, alt }: { src: string; alt: string }) => {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);

  return (
    <Box
      sx={{
        width: 72,
        height: 72,
        position: "relative",
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: "rgba(255,255,255,0.05)",
      }}
    >
      {/* Skeleton */}
      {!loaded && !error && (
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
        />
      )}

      {/* Image */}
      <Box
        component="img"
        src={error ? "/fallback.png" : src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          console.log("Image failed:", src);
          setError(true);
          setLoaded(true); // 👈 IMPORTANT: stop skeleton
        }}
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block", // 👈 ALWAYS render
        }}
      />
    </Box>
  );
};

function App() {
  const [selectedGame, setSelectedGame] = useState<string>("All");
  const [search, setSearch] = useState("");

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const games = useMemo(() => {
    const unique = Array.from(new Set(mods.map((m: Mod) => m.game)));
    return ["All", ...unique];
  }, []);

  const filteredMods = useMemo(() => {
    return mods.filter((mod: Mod) => {
      const matchesGame =
        selectedGame === "All" || mod.game === selectedGame;

      const matchesSearch = mod.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesGame && matchesSearch;
    });
  }, [selectedGame, search]);

  const highlightText = (text: string, query: string) => {
    if (!query) return text;

    const parts = text.split(new RegExp(`(${query})`, "gi"));

    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span
          key={index}
          style={{
            backgroundColor: "rgba(255,255,0,0.3)",
            borderRadius: 4,
            padding: "0 2px",
          }}
        >
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "background.default",
          py: 4,
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h4" color="#FFF" fontWeight={600} mb={3}>
            List of Mods
          </Typography>

          {/* Filters */}
          <Paper
            sx={{
              p: 2,
              mb: 3,
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
            }}
            elevation={2}
          >
            <Select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              size="small"
              sx={{ minWidth: 180 }}
            >
              {games.map((game) => (
                <MenuItem key={game} value={game}>
                  {game}
                </MenuItem>
              ))}
            </Select>

            <TextField
              size="small"
              label="Search mods"
              variant="outlined"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ flex: 1, minWidth: 200 }}
            />
          </Paper>

          {/* Responsive Content */}
          {isMobile ? (
            // 📱 MOBILE → CARDS
            <Box display="flex" flexDirection="column" gap={2}>
              {filteredMods.map((mod: Mod) => (
                <Card
                  key={mod.id}
                  sx={{
                    display: "flex",
                    gap: 2,
                    p: 2,
                    alignItems: "center",
                  }}
                >
                  <LazyImage src={mod.image} alt={mod.name} />

                  <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                    <Typography fontSize={16} fontWeight={600}>
                      {mod.name}
                    </Typography>

                    <Typography fontSize={14} color="text.secondary" mb={1}>
                      {mod.game}
                    </Typography>

                    <Link
                      href={mod.url}
                      target="_blank"
                      underline="hover"
                      sx={{ fontSize: 14 }}
                    >
                      View Mod
                    </Link>
                  </CardContent>
                </Card>
              ))}

              {filteredMods.length === 0 && (
                <Typography textAlign="center" sx={{ mt: 4 }}>
                  No mods found
                </Typography>
              )}
            </Box>
          ) : (
            // 🖥️ DESKTOP → TABLE
            <Paper elevation={2} sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 600 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontSize: 16, fontWeight: 600 }}>
                      Cover
                    </TableCell>
                    <TableCell sx={{ fontSize: 16, fontWeight: 600 }}>
                      Mod Name
                    </TableCell>
                    <TableCell sx={{ fontSize: 16, fontWeight: 600 }}>
                      Game
                    </TableCell>
                    <TableCell sx={{ fontSize: 16, fontWeight: 600 }}>
                      Link
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredMods.map((mod: Mod) => (
                    <TableRow
                      key={mod.id}
                      hover
                      sx={{
                        height: 90,
                        transition: "0.15s",
                        "&:hover": {
                          backgroundColor: "rgba(255,255,255,0.04)",
                        },
                      }}
                    >
                      <TableCell sx={{ py: 2 }}>
                        <LazyImage src={mod.image} alt={mod.name} />
                      </TableCell>

                      <TableCell>
                        <Typography fontSize={16} fontWeight={500}>
                          {highlightText(mod.name, search)}
                        </Typography>
                      </TableCell>

                      {/* <TableCell>
                        <Typography fontSize={15} color="text.secondary">
                          {mod.game}
                        </Typography>
                      </TableCell> */}

                      <TableCell>
                        <Typography
                          fontSize={15}
                          color="text.secondary"
                          sx={{
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            bgcolor:
                              selectedGame !== "All" && mod.game === selectedGame
                                ? "rgba(25, 118, 210, 0.2)"
                                : "transparent",
                          }}
                        >
                          {mod.game}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Link
                          href={mod.url}
                          target="_blank"
                          underline="hover"
                          sx={{ fontSize: 15 }}
                        >
                          View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}

                  {filteredMods.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography fontSize={16}>No mods found</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Paper>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App
