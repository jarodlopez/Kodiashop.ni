// Retoques visuales del panel: esquinas redondeadas y campos más cómodos en el celular.
const css = `
  [data-ui="TextInput"] input, [data-ui="TextInput"] span, [data-ui="TextArea"] textarea, [data-ui="TextArea"] span { border-radius: 12px !important; }
  [data-ui="Button"], [data-ui="Button"] > span { border-radius: 12px; }
  fieldset legend { font-size: 1.05em; }
  @media (max-width: 600px) { [data-ui="TextInput"] input { font-size: 16px; } }
`

export default function Estilo(props) {
  return (
    <>
      <style>{css}</style>
      {props.renderDefault(props)}
    </>
  )
}
