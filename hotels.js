// Sugestões de hospedagem por etapa (não são reservas).
export const STAGES=[
 {k:'cidade',n:'Cidade do Panamá',d:'06 a 09/02 · 3 noites',date:'2027-02-06',c:'#d21034',
  intro:'Todos os hotéis que conversamos para a capital. Toque em "Site do hotel" ou "Booking" para abrir a página. Para ver o preço, use 06 a 09/02/2027, 2 adultos. Valores fora do orçamento da agência são estimativas para as 3 noites.',
  crit:[{k:'v',n:'Vista marcante',s:'Vista'},{k:'p',n:'Personalidade',s:'Personalidade',d:'arquitetura, decoração ou história própria'},{k:'l',n:'Boa localização e segurança',s:'Localização'},{k:'e',n:'Experiência no hotel',s:'Experiência',d:'bar, restaurante, café da manhã'},{k:'x',n:'Toque de luxo',s:'Luxo',d:'sem precisar ser o mais caro'}],
  best:'Hilton é o melhor em vista. American Trade é o melhor em personalidade, com a ressalva do barulho.',
  groups:[
   {n:'Orçamento da Carpe Diem (06 a 09/02, café da manhã incluso)',ag:true,h:[
    {n:'Decapolis Hotel Panama City',c:'',cq:'v',t:'Opção 1. Tem quartos com vista para o mar, mas o cotado não indica vista. Há queixas de instalações antigas.',r:'Deluxe Room King Bed (quarto deluxe, cama king size).',cafe:true,p:'R$\u00a02.370,82',q:'Decapolis Hotel Panama City',b:'https://www.booking.com/hotel/pa/radisson-decapolis-panama-city.html'},
    {n:'Courtyard by Marriott Panama Multiplaza Mall',c:'l',cq:'e',t:'Opção 2. Colado no shopping Multiplaza. Mais simples, vista para a cidade.',r:'Standard King (quarto padrão, cama king size).',cafe:true,p:'R$\u00a03.655,82',q:'Courtyard by Marriott Panama Multiplaza Mall',b:'https://www.expedia.com/Panama-City-Hotels-Courtyard-By-Marriott-Panama-Multiplaza-Mall.h1145666.Hotel-Information',bn:'Expedia'},
    {n:'JW Marriott Panama',c:'vlx',cq:'e',t:'Opção 3. Torre de 70 andares em formato de vela, em Punta Pacífica, com cassino. Perto do Multiplaza.',r:'Suíte de luxo, cama king size, vista parcial para o oceano.',cafe:true,p:'R$\u00a010.245,82',u:'https://www.marriott.com/en-us/hotels/ptymj-jw-marriott-panama/overview/',b:'https://www.booking.com/hotel/pa/jw-marriott-panama-city.html'},
    {n:'Ramada Plaza by Wyndham Panama Punta Pacifica',c:'',cq:'l',t:'Opção 4. Em Punta Pacífica, perto do JW Marriott. Não achamos quarto com vista para o mar.',r:'Deluxe Room King Bed (quarto deluxe, cama king size).',cafe:true,p:'R$\u00a02.320,82',u:'https://www.wyndhamhotels.com/pt-br/ramada/panama-city-panama/ramada-plaza-panama-punta-pacifica/overview'}]},
   {n:'Com vista e modernos (pesquisa nossa)',h:[
    {n:'Hilton Panama',c:'vlx',cq:'e',t:'Favorito. Na orla da Avenida Balboa, de frente para a baía, perto do Multicentro e de Bella Vista.',r:'Suíte júnior com vista para o mar (cerca de US$\u00a0333 por noite).',p:'cerca de R$\u00a06.200 com taxas. Confirmar se inclui café.',est:true,u:'https://www.hilton.com/en/hotels/ptyhfhh-hilton-panama/'},
    {n:'Waldorf Astoria Panama',c:'lx',cq:'ve',t:'Marca de luxo do grupo Hilton, na região bancária.',r:'King Deluxe com vista para a cidade, ou One Bedroom King Condo Suite com vista para o mar.',p:'cerca de R$\u00a04.500 (vista cidade). Suíte com vista para o mar e café: R$\u00a010.132.',est:true,u:'https://www.hilton.com/en/hotels/ptytpwa-waldorf-astoria-panama/',b:'https://www.booking.com/hotel/pa/waldorf-astoria-panama.html'},
    {n:'W Panama',c:'x',cq:'le',t:'O mais moderno, com piscina no 15º andar. Vista só para a cidade.',r:'Vista parcial para a cidade.',p:'cerca de R$\u00a05.000.',est:true,u:'https://www.marriott.com/en-us/hotels/ptywh-w-panama/overview/',b:'https://www.booking.com/hotel/pa/w-panama.html'}]},
   {n:'Com personalidade (Casco Viejo)',h:[
    {n:'American Trade Hotel',c:'plex',cq:'',t:'Prédio de 1917 restaurado, madeira escura e azulejos antigos, clube de jazz e piscina no terraço. Atenção: sino da igreja e música na praça até de madrugada.',p:'cerca de R$\u00a05.600 sem café (uns R$\u00a06.300 com café).',est:true,u:'https://slh.com/hotels/american-trade-hotel',b:'https://www.booking.com/hotel/pa/american-trade.html'},
    {n:'Hotel La Compañía',c:'plx',cq:'e',t:'Antigo convento com paredes de pedra e piscina na cobertura. Barulho médio; melhor pedir quarto para o pátio.',p:'cerca de R$\u00a07.800 sem café.',est:true,u:'https://www.hyatt.com/unbound-collection/en-US/ptyub-unbound-hotel-la-compania-casco-antiguo',b:'https://www.booking.com/hotel/pa/la-compania-in-the-unbound-collection-by-hyatt.html'},
    {n:'Sofitel Legend Casco Viejo',c:'vlx',cq:'pe',t:'O mais luxuoso, de frente para a baía, com piscina e vista para o skyline. Único com quarto de frente para o mar.',p:'mais de R$\u00a09.000 sem café.',est:true,u:'https://all.accor.com/hotel/9156/index.pt-br.shtml',b:'https://m.booking.com/hotel/pa/sofitel-legend-casco-viejo.html'},
    {n:'Amarla',c:'pl',cq:'ex',t:'Casarão com só 8 quartos, só para adultos.',p:'cerca de R$\u00a05.000 sem café.',est:true,q:'Amarla Casco Viejo Panama',u:'https://amarla.pa/',b:'https://www.booking.com/hotel/pa/amarla-panama-boutique.html'},
    {n:'Las Clementinas',c:'pl',cq:'e',t:'Casarão dos anos 1930 com suítes amplas tipo apartamento e jardim.',p:'de R$\u00a02.700 a R$\u00a04.200 sem café.',est:true,q:'Las Clementinas Casco Viejo Panama',b:'https://m.booking.com/hotel/pa/las-clementinas.html'},
    {n:'Tántalo',c:'pe',cq:'',t:'Não recomendado: quartos decorados por artistas e terraço famoso, mas música alta até umas 2h.',q:'Tantalo Hotel Casco Viejo Panama',b:'https://www.hotels.com/ho401801',bn:'Hotels.com'}]}]},
 {k:'blas',n:'San Blas',d:'09 a 12/02 ou 10 a 13/02 · 3 noites',date:'2027-02-09',c:'#16a7a2',
  intro:'A ideia é um catamarã com tripulação, no máximo dois casais a bordo e banheiro privativo na cabine. Estimativas para o casal, sem traslado e taxas. Em terra, as opções nas ilhas são rústicas.',
  groups:[
   {n:'Até dois casais, com banheiro privativo',h:[
    {n:'Ohana (catamarã Leopard 43)',t:'Mais indicado. Só duas cabines de hóspedes e refeições incluídas. O site diz que recebe um grupo por vez. A cozinha é toda sem glúten. Mínimo de 3 noites. Confirmar vaga, preço no Carnaval e ar-condicionado.',r:'cama de casal e banheiro privativo.',p:'cerca de R$\u00a09.400 (US$\u00a0275 por pessoa por noite)',est:true,q:'San Blas Islands',u:'https://sanblas.pl/en/ohana/',un:'Site do barco'}]},
   {n:'Outras referências de preço',h:[
    {n:'Lagoon 52-G (cabine em barco compartilhado)',t:'Leva até 10 pessoas, acima do limite de dois casais. A operadora não vende cabines compartilhadas no Carnaval.',r:'cama de casal e banheiro privativo.',p:'cerca de R$\u00a011.400 (US$\u00a0335 por pessoa por noite)',est:true,q:'San Blas Islands',u:'https://www.ampatours.com/san-blas-catamaran-lagoon-52-g/',un:'Site do barco'},
    {n:'Lagoon 42 (barco só para o casal)',t:'Barco inteiro, sem outros hóspedes. É a opção mais cara.',p:'cerca de R$\u00a032.400 (US$\u00a01.900 por noite)',est:true,q:'San Blas Islands',u:'https://www.ampatours.com/san-blas-catamaran-lagoon-42/',un:'Site do barco'},
    {n:'San Blas Catamaran',t:'Operadora de charters privativos com tripulação e refeições a bordo. Ainda sem preço para as datas.',q:'San Blas Catamaran charter'}]},
   {n:'Em terra (rústico)',h:[
    {n:'Yandup Island Lodge',t:'Cabanas sobre a água numa ilha particular, das mais confortáveis da região.'},
    {n:'Isla Diablo',t:'Ilha pequena com cabanas simples e praia de areia branca.',q:'Isla Diablo San Blas'},
    {n:'Kuanidup',t:'Ilha bem isolada, cabanas de praia, clima de natureza total.',q:'Kuanidup San Blas'}]}]},
 {k:'resort',n:'Resort à beira-mar',d:'11 a 14/02 · 3 noites',date:'2027-02-11',c:'#c98f1e',
  intro:'Playa Bonita fica a uns 20 minutos da cidade, perto da entrada do Canal. A Playa Blanca fica a cerca de 1h30 e tem mar mais calmo.',
  groups:[
   {n:'Playa Bonita (preferência de vocês)',h:[
    {n:'Dreams Playa Bonita Panama',t:'All-inclusive da rede Hyatt. É o que vocês vão cotar.'},
    {n:'Playa Bonita Resort & Spa',t:'Resort grande na mesma praia, com várias piscinas.',q:'Playa Bonita Resort and Spa Panama'}]},
   {n:'Alternativas a ~1h30 (Playa Blanca / Farallón)',h:[
    {n:'Riu Playa Blanca',t:'All-inclusive grande e completo, bom custo-benefício.',q:'Riu Playa Blanca Panama'},
    {n:'Bijao Beach Resort',t:'All-inclusive com parque aquático, perto de Santa Clara.',q:'Bijao Beach Resort Panama'}]}]}
];
// Estimativa de custo por data de saída para San Blas (não é cotação).
export const COSTS={
 intro:'Para o casal, com o Hilton na capital e o catamarã Ohana. São preços de internet de 29/12/2026, com dólar a R$\u00a05,68, sem vaga confirmada.',
 opts:[
  {n:'Saída no Carnaval',d:'San Blas de 09 a 12/02',l:[['Hilton, 5 noites','R$\u00a010,4 mil'],['Catamarã, 3 noites','R$\u00a09,4 mil'],['Traslado e taxa de San Blas','R$\u00a02,0 mil'],['Passeios: Canal e Gamboa','R$\u00a01,8 mil']],t:'R$\u00a023,6 mil',o:'Dia 13/02 inteiro para compras. O preço do barco pode subir no Carnaval.'},
  {n:'Saída depois do Carnaval',d:'San Blas de 10 a 13/02',l:[['Hilton, 5 noites','R$\u00a010,4 mil'],['Catamarã, 3 noites','R$\u00a09,4 mil'],['Traslado e taxa de San Blas','R$\u00a02,0 mil'],['Passeios: Canal, Gamboa e Portobelo','R$\u00a02,9 mil']],t:'R$\u00a024,7 mil',o:'Há operadora que ainda conta 10/02 como Carnaval. Compras só na tarde de 13/02 e na manhã de 14/02.'}],
 note:'Fora da conta: voos, refeições na cidade, compras, traslados na capital, seguro, gorjetas e hotel em Brasília. Falta confirmar o preço do Hilton nas datas e se inclui café.'};
