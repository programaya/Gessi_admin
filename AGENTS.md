# Convenciones del proyecto

- Separar cada componente Angular en archivos TypeScript, HTML y SCSS. Configurar el generador para mantener esta separación.
- Diseñar interfaces adaptables desde pantallas pequeñas hasta escritorio. Usar medidas flexibles, puntos de quiebre cuando sean necesarios y comprobar que no haya desbordamientos.
- Dividir las interfaces en componentes con responsabilidades claras y favorecer su reutilización. Usar componentes recursivos cuando los datos o la interfaz tengan una estructura jerárquica recursiva y definir una condición de terminación; no introducir recursividad donde no corresponda.
- Mantener la lógica de servicios y acceso a datos fuera de los componentes de presentación cuando sea apropiado.

- Documentar en español el propósito de cada módulo y las decisiones, contratos, supuestos y limitaciones relevantes; mantener la documentación actualizada con cada cambio. Evitar comentarios que solo repitan el código.
