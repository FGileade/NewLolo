// Registro das camaras de chefe: para cada capitulo com luta (HP > 0), cria a
// camara "B<id>" com o layout da cena do livro (cenas_chefe.ms) e o mesmo chefe.
// A camara de puzzle <id> perde o chefe (ver camaraCarregar) e leva a "B<id>".

camarasCenasRegistrar = function()
  if jornadaCapitulos.length == 0 then jornadaDadosInit() end
  for i = 0 to jornadaCapitulos.length - 1
    local d = jornadaCapitulos[i]
    local id = d[0]
    if d[10] > 0 and not camarasIdExiste("B" + id) then
      local base = camarasGet(id)
      local cena = camarasCenaGet(id)
      if base != null and cena != null then
        camarasLista.push(["B" + id, "Chefe " + id + " - " + d[9], base[2], cena[1], cena[2], cena[3], 0, base[7], base[8], base[9], base[10], base[11], "A cena do confronto. " + d[9] + " aguarda."])
      end
    end
  end
end
