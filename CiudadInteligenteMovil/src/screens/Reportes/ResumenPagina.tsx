import { Text, View } from "react-native";
import { styles } from "../../components/ui";
import { listaStyles } from "./ListaReportes.styles";

// "Tienes N reportes" / "Total: N reportes" + "Página X de Y"
export function ResumenPagina({ prefijo, total, pagina, totalPaginas }: { prefijo: string; total: number; pagina: number; totalPaginas: number }) {
  return (
    <View style={[styles.row, listaStyles.entreExtremos]}>
      <Text style={styles.text}>
        {prefijo} <Text style={styles.bold}>{total}</Text> reportes
      </Text>
      <Text style={styles.text}>
        Página <Text style={styles.bold}>{pagina}</Text> de <Text style={styles.bold}>{totalPaginas}</Text>
      </Text>
    </View>
  );
}
