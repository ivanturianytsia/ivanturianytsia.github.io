import * as T from 'three'

const history = [
  [
    'Forgent',
    'Senior Product Engineer',
    'Founding Engineer',
    'May 2025 – Present',
    [
      'First engineering hire; led a team of three engineers building the knowledge base powering AI agents, including SharePoint and Google Drive integrations and a Model Context Protocol (MCP) server.',
      'Built an agentic loop that autonomously repairs tender ingestion pipeline failures across 200+ tender portals.',
      'Built AI-powered tender requirements extraction, eligibility assessments and checklists, including UI and evaluations.',
      'Expanded tender discovery into France and Italy through portal integrations, data deduplication and localization.',
      'Built a notification framework across in-app, email, Microsoft Teams and Slack; established engineering hiring and owned customer support.',
    ],
    'forgent.png',
    '#ffffff',
    -2.76,
    10,
    Math.PI / 2,
  ],
  [
    'Stripe',
    'Technical Solutions',
    'Engineer',
    'Sep 2022 – May 2025',
    [
      "Worked directly with developers worldwide to design and debug integrations with Stripe's financial infrastructure, partnering with product engineering teams to improve developer experience.",
      'Designed, built and rolled out Temporal-based notification infrastructure, leading a global team across five time zones.',
      'Built observability, debugging and internal support tooling in Ruby and React, making complex financial and system data accessible to thousands of support agents, specialists and engineers.',
      'Repeatedly earned Exceeds Expectations ratings and leadership recognition for engineering contributions beyond core role responsibilities.',
    ],
    'stripe.png',
    '#635bff',
    -1.05,
    12.76,
    Math.PI,
  ],
  [
    'Klarna',
    'Senior Software',
    'Engineer',
    'Jul 2020 – Sep 2022',
    [
      'Promoted from Engineer to Senior Engineer in May 2022.',
      'Designed a service handling 50M+ monthly requests to support marketing and consumer privacy compliance.',
      'Led a microservices migration delivered ahead of schedule, supporting adjacent teams through technical presentations and pair programming.',
      'Built privacy tools using Node.js, TypeScript, Docker and React; mentored a junior engineer through promotion.',
    ],
    'klarna.png',
    '#ffb3c7',
    1.05,
    12.76,
    Math.PI,
  ],
  [
    'Envio Systems',
    'Full-stack Developer',
    '',
    'Jul 2018 – Jun 2020',
    [
      'Built a building management system using Django, AngularJS, Docker, PostgreSQL and MQTT.',
    ],
    'envio.jpg',
    '#e7f4fd',
    2.76,
    10,
    -Math.PI / 2,
  ],
] as const

function tapestry(entry: (typeof history)[number], manager: T.LoadingManager) {
  const [name, role, second, dates, comment, logo, color, x, z, yaw] = entry
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const c = canvas.getContext('2d')!
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(512, 0)
  c.lineTo(512, 858)
  c.lineTo(256, 1024)
  c.lineTo(0, 858)
  c.closePath()
  c.clip()
  c.fillStyle = color
  c.fillRect(0, 0, 512, 1024)
  const ink = name === 'Stripe' ? '#fff' : '#171625'
  const trim =
    name === 'Stripe'
      ? '#dad8ff'
      : name === 'Envio Systems'
        ? '#148aac'
        : name === 'Klarna'
          ? '#762044'
          : '#494949'
  c.strokeStyle = trim
  for (const inset of [15, 30]) {
    c.lineWidth = inset === 15 ? 6 : 2
    c.beginPath()
    c.moveTo(inset, 0)
    c.lineTo(inset, 858 - inset * 0.6)
    c.lineTo(256, 1024 - inset * 1.25)
    c.lineTo(512 - inset, 858 - inset * 0.6)
    c.lineTo(512 - inset, 0)
    c.stroke()
  }
  c.textAlign = 'center'
  function line(text: string, y: number, font: string, paint = ink) {
    c.fillStyle = paint
    c.font = font
    c.fillText(text, 256, y, 430)
  }
  line('—   ✦   —', 114, '40px Georgia', trim)
  line(name, 466, 'bold 60px Georgia')
  line(role, 565, '600 36px system-ui')
  line(second, 613, '600 33px system-ui')
  line(dates, 705, '600 32px system-ui', ink)
  line('✧', 881, '90px Georgia', trim)
  new T.ImageLoader(manager).load('/marks/' + logo, (img) => {
    if (name === 'Envio Systems') c.drawImage(img, 100, 60, 180, 90, 116, 199, 280, 140)
    else {
      c.save()
      // Blend the logo foreground into the cloth without the favicon tile.
      if (name === 'Forgent') c.globalCompositeOperation = 'difference'
      if (name === 'Stripe') c.globalCompositeOperation = 'lighten'
      if (name === 'Klarna') c.globalCompositeOperation = 'darken'
      c.drawImage(img, 161, 174, 190, 190)
      c.restore()
    }
    texture.needsUpdate = true
  })
  const geometry = new T.PlaneGeometry(1.6, 3.2, 48, 8)
  const pos = geometry.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i)
    // Keep the type nearly flat so the folds do not hide letters at an angle.
    const fold = 0.22 + 0.78 * T.MathUtils.smoothstep(Math.abs(pos.getY(i)), 0.55, 1.35)
    pos.setZ(i, fold * (0.029 * Math.cos(u * 18) + 0.012 * Math.sin(u * 29)))
    pos.setY(i, pos.getY(i) + 0.08 * u * u)
  }
  geometry.computeVertexNormals()
  const cloth = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      map: texture,
      alphaTest: 0.5,
      emissiveMap: texture,
      emissiveIntensity: 0.42,
      emissive: 0xffffff,
    }),
  )
  cloth.position.set(x, 1, z)
  cloth.rotation.y = yaw
  cloth.userData = {
    label: name,
    comment,
    details: [role, second, dates].filter(Boolean).join('\n'),
    canvas,
  }
  return cloth
}

export function createHall(manager: T.LoadingManager) {
  const group = new T.Group()
  const oak = new T.MeshStandardMaterial({ color: 0x492c21 })
  const brass = new T.MeshStandardMaterial({ color: 0xda9f52, metalness: 0.48, roughness: 0.36 })
  const stone = new T.MeshStandardMaterial({ color: 0x91786a })
  const rug = new T.MeshStandardMaterial({ color: 0x722038 })
  function block(x: number, y: number, z: number, w: number, h: number, d: number, m: T.Material) {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  // Wrap the runner over every riser, including the lip of the study floor.
  for (let i = 0; i < 8; i++) {
    const y = -i * 0.15,
      z = 3 + i * 0.25
    block(0, y - 0.315, z + 0.125, 2.02, 0.33, 0.254, stone)
    // Tread and leading vertical face are separate to keep the trim continuous.
    for (const [x, w, mat, h] of [
      [0, 1.14, rug, 0.014],
      [-0.52, 0.025, brass, 0.019],
      [0.52, 0.025, brass, 0.019],
    ] as const) {
      block(x, y - 0.15 + h, z + 0.135, w, 0.012, 0.255, mat)
      block(x, y - 0.075 + h, z + h, w, 0.16, 0.012, mat)
    }
  }
  block(0, -1.186, 8.85, 1.14, 0.012, 7.71, rug)
  for (const x of [-0.52, 0.52]) block(x, -1.181, 8.85, 0.025, 0.012, 7.71, brass)
  block(0, -0.08, 2.98, 2, 0.16, 0.04, stone)
  for (const z of [2.94, 5.08]) {
    for (const x of [-0.93, 0.93]) {
      block(x, 0.25, z, 0.2, 3.25, 0.32, oak)
      block(x, 1.86, z, 0.29, 0.12, 0.39, brass)
    }
    const arch = new T.Shape()
    arch.moveTo(-1.06, 1.9)
    arch.lineTo(-1.06, 3.125)
    arch.lineTo(1.06, 3.125)
    arch.lineTo(1.06, 1.9)
    arch.absarc(0, 1.9, 0.83, 0, Math.PI, false)
    arch.closePath()
    const frame = new T.Mesh(
      new T.ExtrudeGeometry(arch, { depth: 0.32, curveSegments: 32, bevelEnabled: false }),
      oak,
    )
    frame.position.z = z - 0.16
    group.add(frame)
    const rim = new T.Mesh(new T.TorusGeometry(0.86, 0.035, 10, 64, Math.PI), brass)
    rim.position.set(0, 1.9, z + (z < 4 ? -0.163 : 0.163))
    group.add(rim)
  }
  for (const entry of history) {
    const cloth = tapestry(entry, manager)
    group.add(cloth)
    const { x, z } = cloth.position
    block(x, 2.65, z, 1.88, 0.075, 0.08, brass).rotation.y = cloth.rotation.y
  }
  for (const sign of [-1, 1]) {
    for (const z of [5.35, 8, 11.9]) {
      const x = sign * 2.7
      block(x, 0.96, z, 0.32, 4.32, 0.32, oak)
      for (const y of [-0.95, 2.76]) block(x, y, z, 0.47, 0.29, 0.47, brass)
      block(x * 0.93, 1.13, z, 0.19, 0.52, 0.19, new T.MeshBasicMaterial({ color: 0xffdd94 }))
      for (const y of [0.84, 1.42]) block(x * 0.93, y, z, 0.26, 0.08, 0.26, brass)
    }
  }
  for (const z of [5.35, 8, 11.9]) block(0, 2.96, z, 6, 0.29, 0.32, oak)
  for (const z of [5, 11]) {
    const light = new T.PointLight(0xffbf79, 13, 7)
    light.position.set(0, 1.7, z)
    group.add(light)
  }
  return group
}
