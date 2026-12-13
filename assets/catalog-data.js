'use strict';
// name | compositing recipe | motif | palette | count, size, edge softness, animation, character
const CatalogRows = [
['Light & glow', `
Bottom Glow|edge|bottom|honey|35,60,30,20,0
Hidden Light|panel|hidden|amber|70,40,20,22,0
Edge Light|edge|sides|glacier|24,56,22,14,2
Gold Focus Bars|beam|focus|honey|22,45,44,23,18
Spectrum Curtain|silk|spectrum|spectrum|67,50,64,48,36
Gold Rays|ray|gold|honey|54,38,49,25,25
Lumen Curtain|beam|lumen|glacier|68,38,75,26,38
Light Threads|silk|threads|glacier|79,16,22,40,65
Misted Lights|atmos|mist|glacier|42,50,75,34,32
Gradient Sweep|edge|gradient|spectrum|73,80,42,56,0
Threshold|panel|threshold|shadow|43,47,18,33,40
Edge Chase|edge|chase|ion|17,45,45,70,0
Light Slab|panel|slab|ion|55,38,7,22,50
Bloom Bars|beam|bloom|rose|32,62,84,32,48
Light Field|particles|lights|honey|45,57,74,30,45
Long Exposure|beam|exposure|magenta|53,62,58,76,29
Bar Array|beam|array|glacier|72,18,29,29,43
Rays|ray|open|pearl|55,27,40,34,56
Scan Beam|beam|scan|ion|14,35,33,73,0
Streaks|beam|streak|magenta|73,28,22,79,75
Laser Planes|beam|laser|ion|41,17,17,63,80
Light Columns|beam|columns|shadow|34,52,50,39,49
Light Corridor|grid|corridor|glacier|64,45,54,60,49
Volume Rays|ray|volume|smoke|45,52,86,34,35
Wide Bloom|edge|wide|pearl|69,91,30,24,0
Spectrum Sweep|beam|prism|spectrum|59,60,52,52,67
Double Sweep|beam|double|rose|24,66,51,57,74
`],
['Fabric & ribbons', `
Pinched Silk|silk|pinched|rose|48,42,55,33,74
Gold Leaf|leaf|flakes|honey|49,47,29,41,56
Emerald Satin|silk|satin|emerald|61,53,65,31,51
Amber & Blue|silk|dual|amber|57,63,61,40,52
Satin Dawn|silk|dawn|dawn|62,63,55,35,54
Linear Drift|silk|linear|pearl|38,45,40,49,47
Silk Light|silk|sheen|pearl|45,56,54,33,68
Wave Slats|beam|slats|ion|64,28,36,65,57
Silk Wave|silk|wave|ion|61,54,52,57,80
Dune Lines|silk|dune|honey|72,18,21,28,64
Ribbon Light|silk|ribbon|cranberry|34,62,51,48,83
Scrim Layers|silk|scrim|pearl|57,54,34,46,41
Midnight Satin|silk|midnight|ink|76,52,61,39,48
Rose Gold|silk|rose|rose|42,62,66,32,58
Velvet Night|silk|velvet|purple|56,68,78,25,39
Emerald Silk|silk|emerald|emerald|52,48,57,50,93
Pearl Satin|silk|pearl|pearl|51,66,72,27,65
`],
['Water, smoke & glass', `
Water Curtain|liquid|curtain|aqua|71,35,51,51,44
Caustic Depths|liquid|caustic|aqua|61,69,42,55,56
Glass Ripple|liquid|glass|glacier|53,46,44,49,40
Plasma|liquid|plasma|magenta|36,65,65,67,78
Glass Orb|rings|orb|glacier|44,64,54,37,38
Glass Stack|panel|glass|glacier|52,64,55,44,42
Static Glass|grid|glass|shadow|68,53,48,18,57
Fog Bank|atmos|bank|smoke|48,81,82,31,22
Pool|liquid|pool|aqua|48,69,50,37,75
Ripple Floor|liquid|floor|ion|67,51,34,59,55
Smoke Columns|atmos|columns|smoke|48,64,87,35,41
Glass Fins|panel|fins|ion|62,49,40,49,77
Glass Cross|cross|glass|glacier|62,50,57,38,54
Glass Torus|rings|torus|ion|64,52,53,51,64
Mulled Steam|atmos|steam|cranberry|43,65,85,46,40
`],
['Shapes & geometry', `
Mesh|grid|mesh|purple|65,55,33,42,65
Arch Opening|panel|arch|honey|49,54,44,36,65
Oculus|rings|oculus|honey|43,65,54,34,46
Ramp Squares|grid|ramp|spectrum|61,55,35,57,65
Floating Ellipse|rings|ellipse|rose|21,71,53,36,65
Halo|rings|halo|pearl|23,47,85,31,28
Portal|rings|portal|purple|66,63,48,51,65
Pillar|panel|pillar|shadow|28,45,49,39,55
Flow|silk|flow|aqua|54,34,45,68,76
Curved Horizon|rings|horizon|dawn|32,78,69,30,46
Dot Curtain|particles|curtain|rose|70,49,42,36,72
Burst Fans|ray|fan|dawn|60,46,45,51,75
Rings|rings|rings|aqua|56,61,30,40,83
Arc|rings|arc|rose|22,69,48,43,60
Point Wave|particles|wave|aqua|72,53,25,56,67
Dot Globe|wire|dots|ion|68,62,38,39,59
Halo Ring|rings|halo-ring|honey|26,60,50,37,59
Echo|rings|echo|purple|55,63,58,43,68
Block Wall|grid|wall|honey|61,61,37,33,57
Panel Mosaic|grid|mosaic|aqua|67,68,42,53,50
Scan Bands|beam|bands|purple|70,34,39,50,48
Moiré|grid|moire|rose|79,54,24,42,64
Checker Warp|grid|checker|ink|67,52,38,66,66
Grid Floor|grid|floor|ion|63,53,41,48,63
Phase Rings|rings|phase|spectrum|67,69,42,66,76
Scan Grid|grid|scan|glacier|64,57,38,63,58
Wire Sphere|wire|sphere|glacier|65,60,39,48,63
Wire Cube|wire|cube|magenta|48,61,37,50,35
Nested Squares|wire|squares|honey|62,58,41,44,50
Scan Panel|panel|scan|aqua|59,56,42,67,54
`],
['Sky, stars & seasons', `
Hoarfrost|frost|hoar|glacier|54,62,26,35,56
Embers & Snow|particles|embers|amber|66,46,43,51,42
Sky Opening|atmos|sky|dawn|41,82,85,30,62
Eclipse|rings|eclipse|shadow|25,54,76,24,39
Glitter|particles|glitter|honey|71,47,39,59,73
Event Horizon|rings|event|purple|72,58,66,48,52
Planet Rise|rings|planet|dawn|29,58,58,37,53
Snow Glint|particles|snow|glacier|64,43,42,54,55
Deep Field|particles|deep|ink|72,36,50,44,57
Advent Dawn|ray|advent|dawn|46,68,70,27,49
Shepherds' Sky|nativity|sky|ink|50,59,43,36,64
Fir Needles|frost|fir|emerald|63,68,29,42,29
Aurora Fields|silk|aurora|emerald|68,67,64,39,74
Window Snow|frost|window|glacier|56,67,44,43,56
Twinkle Grid|particles|twinkle|honey|68,41,31,53,64
Bauble Bands|nativity|baubles|cranberry|54,59,52,35,63
Kaleido Flake|frost|kaleido|ion|66,69,37,44,64
Halftone Snow|print|snow|glacier|66,61,34,46,70
Stardust Veil|particles|veil|purple|82,51,69,37,51
Gold Leaf Snow|leaf|snow|honey|67,49,43,54,57
Tinsel|beam|tinsel|honey|80,21,60,60,65
Ice Rays|ray|ice|glacier|64,35,43,42,74
Midnight Gold|particles|midnight|shadow|62,49,56,28,62
Star of Wonder|nativity|star|honey|43,69,56,35,65
`],
['Worship & print', `
Cross of Rays|cross|rays|honey|52,47,70,43,61
Silhouette Cross|cross|silhouette|dawn|50,58,56,35,58
Two Inks|print|two|rose|52,60,33,43,68
Ink Halftone|print|ink|ink|64,57,28,49,61
Chalk Smear|print|chalk|pearl|56,57,33,46,56
Print Slits|print|slits|cranberry|65,54,24,62,63
Riso Halo|print|riso|dawn|57,58,31,36,70
Gabriel Print|nativity|gabriel|pearl|57,62,37,31,56
Hondius · Annunciation|nativity|annunciation|honey|60,63,32,31,48
Bout · Shepherds|nativity|shepherds|emerald|63,58,37,36,57
`]];
if(typeof module!=='undefined')module.exports=CatalogRows;
