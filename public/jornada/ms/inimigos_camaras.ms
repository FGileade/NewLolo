// Inimigos por camara (Bloco Inimigos): [id, [[tipo, x, y], ...]].
// Posicoes fora do caminho da solucao validada (tools/camaras). PROVISORIO: refinar jogando.

inimTab = []

inimTabInit = function()
  if camarasLoloInimigos != null then camarasLoloInimigos() end
  if inimTab.length > 0 then return end
  inimTab.push(["3B", [["serpente_areia", 13, 10], ["filhote_harpia", 12, 1]]])
  inimTab.push(["3C", [["nevoa_negra", 11, 1], ["nevoa_negra", 6, 2]]])
  inimTab.push(["3D", [["vigia_pedra", 9, 6], ["serpente_areia", 11, 1]]])
  inimTab.push(["3E", [["espinheiro", 11, 2], ["espinheiro", 8, 9]]])
  inimTab.push(["4A", [["serpente_areia", 8, 5], ["serpente_areia", 3, 11], ["vigia_pedra", 13, 1]]])
  inimTab.push(["4B", [["lamparina_apagada", 5, 10], ["lamparina_apagada", 6, 1], ["lamparina_apagada", 2, 5]]])
  inimTab.push(["4C", [["vigia_pedra", 2, 10], ["vigia_pedra", 5, 11]]])
  inimTab.push(["4D", [["sombra_inveja", 11, 12], ["serpente_areia", 2, 7]]])
  inimTab.push(["4E", [["vigia_pedra", 11, 10], ["cranio_osso", 4, 12]]])
  inimTab.push(["5C", [["corvo_orev", 14, 1], ["corvo_orev", 13, 4]]])
  inimTab.push(["5D", [["vigia_pedra", 12, 1], ["vigia_pedra", 9, 6]]])
  inimTab.push(["5E", [["cranio_osso", 9, 12], ["cranio_osso", 10, 7]]])
  inimTab.push(["7A", [["serpente_areia", 5, 6], ["serpente_areia", 4, 3]]])
  inimTab.push(["7B", [["sombra_inveja", 2, 5], ["lamparina_apagada", 11, 11]]])
  inimTab.push(["7C", [["filhote_harpia", 5, 3], ["cranio_osso", 4, 11]]])
  inimTab.push(["7D", [["espinheiro", 4, 4], ["espinheiro", 11, 9]]])
  inimTab.push(["7E", [["serpente_areia", 12, 6], ["nevoa_negra", 3, 5]]])
  inimTab.push(["8A", [["lamina_viva", 9, 3], ["lamina_viva", 9, 11], ["lamina_viva", 1, 6]]])
  inimTab.push(["8B", [["sombra_inveja", 4, 5], ["sombra_inveja", 1, 8]]])
  inimTab.push(["8C", [["vigia_pedra", 7, 11], ["corvo_orev", 1, 9]]])
  inimTab.push(["8D", [["cranio_osso", 8, 10], ["cranio_osso", 3, 9], ["lamina_viva", 12, 3]]])
  inimTab.push(["8E", [["cranio_osso", 12, 9], ["cranio_osso", 2, 9]]])
  inimTab.push(["9A", [["nevoa_negra", 14, 4], ["nevoa_negra", 5, 10]]])
  inimTab.push(["9B", [["serpente_areia", 5, 6], ["espinheiro", 9, 12]]])
  inimTab.push(["9D", [["lamparina_apagada", 6, 5], ["lamparina_apagada", 3, 12], ["vigia_pedra", 1, 9]]])
  inimTab.push(["9E", [["vigia_pedra", 3, 10], ["vigia_pedra", 11, 3]]])
  inimTab.push(["10A", [["corvo_orev", 6, 3], ["corvo_orev", 13, 8], ["corvo_orev", 11, 11]]])
  inimTab.push(["10B", [["corvo_orev", 13, 1], ["corvo_orev", 12, 8], ["vigia_pedra", 14, 5]]])
  inimTab.push(["10E", [["cranio_osso", 11, 10], ["nevoa_negra", 12, 6]]])
end
