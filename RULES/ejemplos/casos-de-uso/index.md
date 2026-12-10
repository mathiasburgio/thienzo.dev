# Casos de uso de `index`

Pantalla pública de acceso al sistema. En este ejemplo se abre en `/` y ofrece tres acciones a las personas que todavía no iniciaron sesión.

## Registrarse

### Requisitos

La persona ingresa un correo electrónico válido y una contraseña que cumpla las reglas del proyecto. Cada correo puede estar asociado a una sola cuenta.

### Disparo y ejecución

1. La persona elige «Registrarse» y completa el formulario.
2. Al enviarlo, el sistema valida los campos y comprueba que el correo esté disponible.
3. Si los datos son válidos, el sistema crea la cuenta, guarda el hash de la contraseña e inicia sesión. La persona pasa a la pantalla inicial del área autenticada.
4. Si la validación falla o el registro no puede completarse, el sistema muestra un mensaje y permite corregir los datos o elegir «Iniciar sesión».

### Alcance y limitaciones

Cubre el alta de una cuenta con los permisos iniciales que defina el proyecto. Los campos de perfil adicionales y la verificación de correo, si se requieren, se definen para cada sistema.

## Iniciar sesión

### Requisitos

La persona tiene una cuenta registrada y presenta su correo y contraseña.

### Disparo y ejecución

1. La persona elige «Iniciar sesión», completa sus credenciales y envía el formulario.
2. El sistema verifica las credenciales. Con la contraseña habitual, inicia sesión y abre la pantalla inicial del área autenticada. Con una contraseña temporal vigente, inicia una sesión limitada al formulario de cambio obligatorio.
3. Si las credenciales son inválidas, muestra «Correo o contraseña incorrectos» y permite volver a intentar o elegir «Recuperar contraseña».

### Alcance y limitaciones

La sesión iniciada con una contraseña temporal solo da acceso al cambio de contraseña. El acceso al resto del sistema queda habilitado tras completar ese cambio e ingresar con la nueva contraseña.

## Recuperar contraseña

### Requisitos

El sistema tiene un número de WhatsApp de soporte configurado. La persona tiene una cuenta registrada y el administrador verifica su identidad antes de restablecer el acceso.

### Disparo y ejecución

1. La persona elige «Recuperar contraseña» en `index`. Se abre una conversación de WhatsApp con el administrador, con un mensaje sugerido como «Hola, necesito restablecer mi contraseña».
2. El administrador verifica la identidad de la persona, asigna una contraseña temporal para ese restablecimiento y se la comunica en privado. En este ejemplo, la contraseña temporal es `123456789`. En cada restablecimiento real se asigna una distinta.
3. La persona vuelve a `index`, elige «Iniciar sesión» e ingresa con su correo y la contraseña temporal. El sistema la lleva al formulario para elegir una contraseña nueva.
4. Cuando la nueva contraseña cumple las reglas del proyecto, el sistema la guarda, invalida la temporal y devuelve a la persona a «Iniciar sesión» para que ingrese con su nueva contraseña.

### Alcance y limitaciones

La recuperación depende de la atención del administrador y de que este pueda comprobar la identidad de la persona. Si la contraseña temporal vence, la persona solicita otra por WhatsApp. El procedimiento interno del administrador se documenta en el caso de uso de su propia pantalla.

### Decisiones pendientes por proyecto

- Número de WhatsApp de soporte y método de verificación de identidad.
- Vigencia de la contraseña temporal y requisitos para elegir la nueva contraseña.
