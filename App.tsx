import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET_INITIAL = 200;

const DEPENSES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

type Filtre = 'Toutes' | 'En attente';

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DEPENSES_INITIALES);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');

  // Identifiant unique : max existant + 1, robuste aux suppressions
  const prochainId = depenses.length === 0
    ? 1
    : Math.max(...depenses.map((d) => d.id)) + 1;

  // ---------- Statistiques (toujours sur TOUTES les dépenses) ----------
  const total = depenses.reduce((s, d) => s + d.montant, 0);
  const valide = depenses.filter((d) => d.validee).reduce((s, d) => s + d.montant, 0);
  const enAttente = depenses.filter((d) => !d.validee).reduce((s, d) => s + d.montant, 0);
  const reste = BUDGET_INITIAL - total;

  // ---------- Validation ----------
  const validerSaisie = (): number | null => {
    const libelleNettoye = libelle.trim();
    if (libelleNettoye === '') {
      setErreur('Le libellé ne peut pas être vide.');
      return null;
    }
    const montantNormalise = montant.trim().replace(',', '.');
    if (montantNormalise === '') {
      setErreur('Le montant est obligatoire.');
      return null;
    }
    if (!/^\d+(\.\d+)?$/.test(montantNormalise)) {
      setErreur('Le montant doit être un nombre positif.');
      return null;
    }
    const valeur = Number(montantNormalise);
    if (!isFinite(valeur) || valeur <= 0) {
      setErreur('Le montant doit être strictement positif.');
      return null;
    }
    if (/\.\d{3,}$/.test(montantNormalise)) {
      setErreur('Maximum deux chiffres après la virgule.');
      return null;
    }
    setErreur('');
    return valeur;
  };

  // ---------- Ajout / Modification ----------
  const enregistrer = () => {
    const valeur = validerSaisie();
    if (valeur === null) return;

    if (idEnEdition !== null) {
      setDepenses((prev) =>
        prev.map((d) =>
          d.id === idEnEdition
            ? { ...d, libelle: libelle.trim(), montant: valeur, categorie }
            : d
        )
      );
      setIdEnEdition(null);
    } else {
      const nouvelle: Depense = {
        id: prochainId,
        libelle: libelle.trim(),
        montant: valeur,
        categorie,
        validee: false,
      };
      setDepenses((prev) => [...prev, nouvelle]);
    }

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  // ---------- Actions sur les cartes ----------
  const basculerStatut = (id: number) => {
    setDepenses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  };

  const supprimer = (id: number) => {
    setDepenses((prev) => prev.filter((d) => d.id !== id));
    if (idEnEdition === id) {
      setIdEnEdition(null);
      setLibelle('');
      setMontant('');
      setCategorie('Cours');
      setErreur('');
    }
  };

  const commencerEdition = (d: Depense) => {
    setIdEnEdition(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  };

  const annulerEdition = () => {
    setIdEnEdition(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  // ---------- Filtrage (affichage uniquement) ----------
  const depensesAffichees =
    filtre === 'Toutes' ? depenses : depenses.filter((d) => !d.validee);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      {/* Statistiques */}
      <View style={styles.statsBox}>
        <Text style={styles.statsTexte}>Total : {total} MAD</Text>
        {reste >= 0 ? (
          <Text style={styles.statsTexte}>Budget restant : {reste} MAD</Text>
        ) : (
          <Text style={styles.statsDepasse}>Budget dépassé de {-reste} MAD</Text>
        )}
        <Text style={styles.statsPetit}>
          {depenses.length} dépenses · Validé : {valide} MAD · En attente : {enAttente} MAD
        </Text>
      </View>

      {/* Formulaire */}
      <TextInput
        style={styles.input}
        placeholder="Libellé"
        value={libelle}
        onChangeText={setLibelle}
      />
      <TextInput
        style={styles.input}
        placeholder="Montant (ex : 12,5)"
        value={montant}
        onChangeText={setMontant}
        keyboardType="decimal-pad"
      />

      <View style={styles.categoriesRow}>
        {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategorie(c)}
            style={[
              styles.categorieBtn,
              categorie === c && styles.categorieBtnActif,
            ]}
          >
            <Text
              style={[
                styles.categorieTexte,
                categorie === c && styles.categorieTexteActif,
              ]}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </View>

      {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable style={styles.boutonPrincipal} onPress={enregistrer}>
        <Text style={styles.boutonPrincipalTexte}>
          {idEnEdition !== null ? 'Enregistrer' : 'Ajouter'}
        </Text>
      </Pressable>

      {idEnEdition !== null && (
        <Pressable style={styles.boutonAnnuler} onPress={annulerEdition}>
          <Text style={styles.boutonAnnulerTexte}>Annuler</Text>
        </Pressable>
      )}

      {/* Filtres */}
      <View style={styles.filtresRow}>
        {(['Toutes', 'En attente'] as Filtre[]).map((f) => (
          <Pressable key={f} onPress={() => setFiltre(f)}>
            <Text
              style={[styles.filtreTexte, filtre === f && styles.filtreActif]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Liste */}
      <FlatList
        data={depensesAffichees}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune dépense à afficher.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.carteTitre}>
              {item.libelle} : {item.montant} MAD
            </Text>
            <Text style={styles.carteSous}>
              {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
            </Text>
            <View style={styles.actionsRow}>
              <Pressable onPress={() => basculerStatut(item.id)}>
                <Text style={styles.actionTexte}>
                  {item.validee ? 'Annuler validation' : 'Valider'}
                </Text>
              </Pressable>
              <Pressable onPress={() => commencerEdition(item)}>
                <Text style={styles.actionTexte}>Modifier</Text>
              </Pressable>
              <Pressable onPress={() => supprimer(item.id)}>
                <Text style={[styles.actionTexte, styles.actionSupprimer]}>
                  Supprimer
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#eef2f8' },
  titre: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: '#0b2a5b' },
  sousTitre: { fontSize: 13, textAlign: 'center', marginBottom: 10, color: '#555' },
  statsBox: { backgroundColor: '#dce6f5', borderRadius: 10, padding: 10, marginBottom: 12 },
  statsTexte: { fontSize: 15, textAlign: 'center', color: '#0b2a5b' },
  statsDepasse: { fontSize: 15, textAlign: 'center', color: '#b00020', fontWeight: 'bold' },
  statsPetit: { fontSize: 11, textAlign: 'center', color: '#555', marginTop: 4 },
  input: {
    backgroundColor: '#fff', borderRadius: 8, borderWidth: 1,
    borderColor: '#c3cfe0', padding: 10, marginBottom: 8,
  },
  categoriesRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  categorieBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#c3cfe0' },
  categorieBtnActif: { backgroundColor: '#0b2a5b' },
  categorieTexte: { color: '#0b2a5b' },
  categorieTexteActif: { color: '#fff' },
  erreur: { color: '#b00020', marginBottom: 8, textAlign: 'center' },
  boutonPrincipal: { backgroundColor: '#0b2a5b', borderRadius: 10, padding: 12, marginBottom: 8 },
  boutonPrincipalTexte: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
  boutonAnnuler: { backgroundColor: '#ccc', borderRadius: 10, padding: 10, marginBottom: 8 },
  boutonAnnulerTexte: { textAlign: 'center', color: '#333' },
  filtresRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginBottom: 8 },
  filtreTexte: { color: '#666', fontSize: 14 },
  filtreActif: { color: '#0b2a5b', fontWeight: 'bold', textDecorationLine: 'underline' },
  vide: { textAlign: 'center', color: '#666', marginTop: 20 },
  carte: { backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 8 },
  carteTitre: { fontSize: 15, fontWeight: 'bold', color: '#0b2a5b' },
  carteSous: { fontSize: 12, color: '#555', marginBottom: 6 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionTexte: { color: '#0b2a5b' },
  actionSupprimer: { color: '#b00020' },
});